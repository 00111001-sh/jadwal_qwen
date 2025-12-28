// storage.js - Data Storage and Management

export class StorageManager {
    constructor() {
        this.storageKey = 'smkScheduleData';
    }

    // Save all application state to localStorage
    saveAll(data) {
        try {
            const dataToSave = {
                classes: data.classes || [],
                teachers: data.teachers || [],
                subjects: data.subjects || [],
                rooms: data.rooms || [],
                scheduleConfig: data.scheduleConfig || {},
                currentSchedule: data.currentSchedule || null,
                isDarkMode: data.isDarkMode || false,
                timestamp: Date.now()
            };
            
            localStorage.setItem(this.storageKey, JSON.stringify(dataToSave));
            return true;
        } catch (error) {
            console.error('Error saving data:', error);
            return false;
        }
    }

    // Load all application state from localStorage
    loadAll() {
        try {
            const savedData = localStorage.getItem(this.storageKey);
            if (savedData) {
                const parsedData = JSON.parse(savedData);

                // Return the data in the same format as the app state
                const result = {
                    classes: parsedData.classes || [],
                    teachers: parsedData.teachers || [],
                    subjects: parsedData.subjects || [],
                    rooms: parsedData.rooms || [],
                    scheduleConfig: parsedData.scheduleConfig || {
                        daysPerWeek: 5,
                        hoursPerDay: 8,
                        daySpecificHours: null,
                        useDaySpecificHours: false,
                        useDayHourTimeConfig: false,
                        dayHourTimeConfig: null,
                        breakSlots: [],
                        maxSolutionsToTry: 1000,
                        timeoutSeconds: 60,
                        optimizationStrategy: 'best_fit',
                        solutionQuality: 'balanced'
                    },
                    currentSchedule: parsedData.currentSchedule || null,
                    isDarkMode: parsedData.isDarkMode !== undefined ? parsedData.isDarkMode : false
                };

                // Validate data integrity after loading
                return this.validateLoadedData(result);
            }
            return null;
        } catch (error) {
            console.error('Error loading data:', error);
            return null;
        }
    }

    // Validate loaded data integrity and clean up references
    validateLoadedData(data) {
        // Clean up subjects that reference non-existent teachers
        const existingTeacherNames = (data.teachers || []).map(t => t.name);
        data.subjects = (data.subjects || []).map(subject => {
            const validTeachers = (subject.teachers || []).filter(t => existingTeacherNames.includes(t));
            return {
                ...subject,
                teachers: validTeachers
            };
        });

        // Clean up teachers that reference non-existent subjects
        const existingSubjectNames = (data.subjects || []).map(s => s.name);
        data.teachers = (data.teachers || []).map(teacher => {
            const validSubjects = (teacher.subjects || []).filter(s => existingSubjectNames.includes(s));
            return {
                ...teacher,
                subjects: validSubjects
            };
        });

        // Clean up subjects that reference non-existent classes in allowedClasses
        const existingClassNames = (data.classes || []).map(c => c.name);
        data.subjects = (data.subjects || []).map(subject => {
            const validAllowedClasses = (subject.allowedClasses || []).filter(className => existingClassNames.includes(className));
            return {
                ...subject,
                allowedClasses: validAllowedClasses
            };
        });

        // Ensure new properties exist in loaded data
        if (!data.scheduleConfig.hasOwnProperty('useDayHourTimeConfig')) {
            data.scheduleConfig.useDayHourTimeConfig = false;
        }
        if (!data.scheduleConfig.hasOwnProperty('dayHourTimeConfig')) {
            data.scheduleConfig.dayHourTimeConfig = null;
        }

        return data;
    }

    // Export data as JSON file
    exportData() {
        try {
            const data = this.loadAll();
            if (!data) {
                alert('No data to export');
                return false;
            }
            
            // Add metadata to the exported data
            const exportData = {
                ...data,
                metadata: {
                    exportDate: new Date().toISOString(),
                    version: '1.0.0',
                    description: 'SMK Schedule Generator Data Export'
                }
            };
            
            const dataStr = JSON.stringify(exportData, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
            
            const exportFileDefaultName = `smk_schedule_data_${new Date().toISOString().slice(0, 10)}.json`;
            
            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileDefaultName);
            linkElement.click();
            
            return true;
        } catch (error) {
            console.error('Error exporting data:', error);
            alert('Error exporting data: ' + error.message);
            return false;
        }
    }

    // Import data from JSON file
    importData(file) {
        return new Promise((resolve, reject) => {
            try {
                const reader = new FileReader();

                reader.onload = (event) => {
                    try {
                        const importedData = JSON.parse(event.target.result);

                        // Validate the imported data structure
                        if (!this.validateImportedData(importedData)) {
                            reject(new Error('Invalid data format'));
                            return;
                        }

                        // Save the imported data
                        this.saveAll(importedData);

                        resolve(importedData);
                    } catch (parseError) {
                        reject(new Error('Invalid JSON format: ' + parseError.message));
                    }
                };

                reader.onerror = () => {
                    reject(new Error('Error reading file'));
                };

                reader.readAsText(file);
            } catch (error) {
                reject(error);
            }
        });
    }

    // Import data from CSV file
    importCSVData(csvFile) {
        return new Promise((resolve, reject) => {
            try {
                const reader = new FileReader();

                reader.onload = (event) => {
                    try {
                        const csvData = event.target.result;
                        const parsedData = this.parseCSV(csvData);

                        // Determine what type of data this is based on headers
                        const importedData = this.convertCSVToScheduleData(parsedData);

                        // Save the imported data
                        this.saveAll(importedData);

                        resolve(importedData);
                    } catch (parseError) {
                        reject(new Error('Error parsing CSV: ' + parseError.message));
                    }
                };

                reader.onerror = () => {
                    reject(new Error('Error reading CSV file'));
                };

                reader.readAsText(csvFile);
            } catch (error) {
                reject(error);
            }
        });
    }

    // Parse CSV string into array
    parseCSV(csvString) {
        const lines = csvString.split(/\r?\n/); // Handle both Windows and Unix line endings
        if (lines.length === 0 || !lines[0].trim()) {
            throw new Error('CSV file is empty');
        }

        // Parse headers carefully to handle quoted values that might contain commas
        const headers = this.parseCSVLine(lines[0]);

        const result = [];

        for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim() === '') continue; // Skip empty lines

            const values = this.parseCSVLine(lines[i]);
            const obj = {};

            for (let j = 0; j < headers.length; j++) {
                if (j < values.length) {
                    obj[headers[j]] = values[j];
                } else {
                    obj[headers[j]] = '';
                }
            }

            result.push(obj);
        }

        return result;
    }

    // Parse a single CSV line, handling quoted values
    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            const nextChar = i < line.length - 1 ? line[i + 1] : '';

            if (char === '"' && !inQuotes) {
                inQuotes = true;
            } else if (char === '"' && nextChar === '"') {
                // Double quotes inside quoted string
                current += '"';
                i++; // Skip next quote
            } else if (char === '"' && inQuotes && (nextChar === ',' || nextChar === '')) {
                inQuotes = false;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }

        result.push(current.trim());
        return result;
    }

    // Convert CSV data to schedule data
    convertCSVToScheduleData(csvData) {
        // Determine the type of CSV based on headers
        if (csvData.length === 0) {
            throw new Error('CSV file is empty');
        }

        const headers = Object.keys(csvData[0]);

        // Check if it's classes CSV
        if (headers.includes('name')) {
            // This might be a classes CSV
            if (headers.includes('id')) {
                // If it has an 'id' field, it's likely a full schedule export
                return this.convertFullScheduleCSV(csvData);
            } else {
                // Check for other identifying fields
                if (headers.includes('subjects') || headers.includes('Teachers')) {
                    // This looks like a teachers CSV
                    return this.convertTeachersCSV(csvData);
                } else if (headers.includes('Total Hours') || headers.includes('totalHours')) {
                    // This looks like a subjects CSV
                    return this.convertSubjectsCSV(csvData);
                } else {
                    // Assume it's a classes CSV
                    return this.convertClassesCSV(csvData);
                }
            }
        }

        // Default: assume it's a full schedule export
        return this.convertFullScheduleCSV(csvData);
    }

    // Convert classes CSV data
    convertClassesCSV(csvData) {
        const classes = csvData.map((row, index) => ({
            id: row.id || `class-${index}`,
            name: row.name || row.Class || row.class || `Class ${index + 1}`
        }));

        // Load existing data and update only the classes
        const existingData = this.loadAll() || {};
        existingData.classes = classes;

        return existingData;
    }

    // Convert teachers CSV data
    convertTeachersCSV(csvData) {
        const teachers = csvData.map((row, index) => {
            // Parse subjects (comma separated if needed)
            let subjects = [];
            if (row.subjects) {
                subjects = row.subjects.split(',').map(s => s.trim());
            } else if (row.Subjects) {
                subjects = row.Subjects.split(',').map(s => s.trim());
            }

            return {
                id: row.id || `teacher-${index}`,
                name: row.name || row.Name || row.teacher || `Teacher ${index + 1}`,
                subjects: subjects,
                preferences: {
                    notMorning: row.notMorning === 'true' || false,
                    notLast: row.notLast === 'true' || false,
                    notDays: row.notDays ? row.notDays.split(',').map(d => d.trim()) : [],
                    maxConsecutive: parseInt(row.maxConsecutive) || 4,
                    breakHours: parseInt(row.breakHours) || 1
                }
            };
        });

        // Load existing data and update only the teachers
        const existingData = this.loadAll() || {};
        existingData.teachers = teachers;

        return existingData;
    }

    // Convert subjects CSV data
    convertSubjectsCSV(csvData) {
        const subjects = csvData.map((row, index) => {
            // Parse teachers (comma separated if needed)
            let teachers = [];
            if (row.teachers) {
                teachers = row.teachers.split(',').map(t => t.trim());
            } else if (row.Teachers) {
                teachers = row.Teachers.split(',').map(t => t.trim());
            } else if (row.teacher) {
                teachers = row.teacher.split(',').map(t => t.trim());
            }

            // Parse allowed classes
            let allowedClasses = [];
            if (row.allowedClasses) {
                allowedClasses = row.allowedClasses.split(',').map(c => c.trim());
            } else if (row['Allowed Classes']) {
                allowedClasses = row['Allowed Classes'].split(',').map(c => c.trim());
            } else if (row.allowed_classes) {
                allowedClasses = row.allowed_classes.split(',').map(c => c.trim());
            }

            return {
                id: row.id || `subject-${index}`,
                name: row.name || row.Name || row.Subject || `Subject ${index + 1}`,
                teachers: teachers,
                totalHours: parseInt(row.totalHours) || parseInt(row['Total Hours']) || 4,
                allowedClasses: allowedClasses,
                specialRequirements: {
                    requiredDay: row.requiredDay || row['Required Day'] || null,
                    requiredHour: parseInt(row.requiredHour) || parseInt(row['Required Hour']) || null,
                    needsLab: row.needsLab === 'true' || row['Needs Lab'] === 'true' || false,
                    isPractical: row.isPractical === 'true' || row['Is Practical'] === 'true' || false,
                    practicalMinHours: parseInt(row.practicalMinHours) || parseInt(row['Practical Min Hours']) || 4,
                    practicalMaxHours: parseInt(row.practicalMaxHours) || parseInt(row['Practical Max Hours']) || 6
                }
            };
        });

        // Load existing data and update only the subjects
        const existingData = this.loadAll() || {};
        existingData.subjects = subjects;

        return existingData;
    }

    // Convert full schedule CSV data
    convertFullScheduleCSV(csvData) {
        // Determine the type of data based on headers
        const headers = Object.keys(csvData[0]);

        if (headers.includes('subjects') || headers.includes('Teachers') || headers.includes('Total Hours')) {
            // This looks like a subjects CSV
            return this.convertSubjectsCSV(csvData);
        } else if (headers.includes('name') && !headers.includes('subjects')) {
            // This looks like a classes CSV
            return this.convertClassesCSV(csvData);
        } else {
            // Default: return existing data, but potentially expand this in the future
            const existingData = this.loadAll() || {};
            return existingData;
        }
    }

    // Validate imported data structure
    validateImportedData(data) {
        // Check required properties
        if (
            !Array.isArray(data.classes) ||
            !Array.isArray(data.teachers) ||
            !Array.isArray(data.subjects) ||
            typeof data.scheduleConfig !== 'object' ||
            typeof data.isDarkMode !== 'boolean'
        ) {
            return false;
        }
        
        // Validate classes
        for (const cls of data.classes) {
            if (typeof cls.id !== 'string' || typeof cls.name !== 'string') {
                return false;
            }
        }
        
        // Validate teachers
        for (const teacher of data.teachers) {
            if (
                typeof teacher.id !== 'string' || 
                typeof teacher.name !== 'string' ||
                !Array.isArray(teacher.subjects)
            ) {
                return false;
            }
        }
        
        // Validate subjects
        for (const subject of data.subjects) {
            if (
                typeof subject.id !== 'string' || 
                typeof subject.name !== 'string' ||
                typeof subject.totalHours !== 'number' ||
                !Array.isArray(subject.allowedClasses) ||
                typeof subject.specialRequirements !== 'object'
            ) {
                return false;
            }
        }
        
        // Validate schedule config
        const requiredConfigKeys = ['daysPerWeek', 'hoursPerDay', 'daySpecificHours', 'useDaySpecificHours', 'useDayHourTimeConfig', 'dayHourTimeConfig', 'maxSolutionsToTry', 'timeoutSeconds', 'optimizationStrategy', 'solutionQuality'];
        for (const key of requiredConfigKeys) {
            if (!(key in data.scheduleConfig)) {
                return false;
            }
        }
        
        return true;
    }

    // Save individual components
    saveClasses(classes) {
        const data = this.loadAll() || {};
        data.classes = classes;
        return this.saveAll(data);
    }

    saveTeachers(teachers) {
        const data = this.loadAll() || {};
        data.teachers = teachers;
        return this.saveAll(data);
    }

    saveSubjects(subjects) {
        const data = this.loadAll() || {};
        data.subjects = subjects;
        return this.saveAll(data);
    }

    saveRooms(rooms) {
        const data = this.loadAll() || {};
        data.rooms = rooms;
        return this.saveAll(data);
    }

    saveScheduleConfig(config) {
        const data = this.loadAll() || {};
        data.scheduleConfig = config;
        return this.saveAll(data);
    }

    saveCurrentSchedule(schedule) {
        const data = this.loadAll() || {};
        data.currentSchedule = schedule;
        return this.saveAll(data);
    }

    // Load individual components
    loadClasses() {
        const data = this.loadAll();
        return data ? data.classes : [];
    }

    loadTeachers() {
        const data = this.loadAll();
        return data ? data.teachers : [];
    }

    loadSubjects() {
        const data = this.loadAll();
        return data ? data.subjects : [];
    }

    loadRooms() {
        const data = this.loadAll();
        return data ? data.rooms : [];
    }

    loadScheduleConfig() {
        const data = this.loadAll();
        return data ? data.scheduleConfig : {};
    }

    loadCurrentSchedule() {
        const data = this.loadAll();
        return data ? data.currentSchedule : null;
    }

    // Clear all stored data
    clearAll() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    // Get storage usage information
    getStorageInfo() {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (data) {
                const bytes = new Blob([data]).size;
                return {
                    size: bytes,
                    sizeKB: (bytes / 1024).toFixed(2),
                    sizeMB: (bytes / (1024 * 1024)).toFixed(2),
                    timestamp: new Date().toISOString()
                };
            }
            return null;
        } catch (error) {
            console.error('Error getting storage info:', error);
            return null;
        }
    }
}