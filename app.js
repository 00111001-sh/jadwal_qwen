// app.js - Main Application File
import { StorageManager } from './storage.js';
import { UIManager } from './ui.js';
import { ConstraintProgrammingScheduler } from './cp.js';

class ScheduleGeneratorApp {
    constructor() {
        this.storage = new StorageManager();
        this.ui = new UIManager();
        this.cp = new ConstraintProgrammingScheduler();

        // Initialize application state
        this.state = {
            classes: [],
            teachers: [],
            subjects: [],
            rooms: [],
            scheduleConfig: {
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
            currentSchedule: null,
            isDarkMode: false
        };

        // Load saved data
        this.loadData();

        // Initialize UI
        this.initUI();

        // Set up event listeners
        this.setupEventListeners();
    }

    loadData() {
        const savedData = this.storage.loadAll();
        if (savedData) {
            this.state = { ...this.state, ...savedData };
        } else {
            // Add some default data for first-time users
            this.addDefaultData();
        }
    }

    addDefaultData() {
        // Add default classes first (no dependencies)
        this.state.classes = [
            { id: '1', name: 'X IPA1' },
            { id: '2', name: 'X IPA2' },
            { id: '3', name: 'XI GPT' },
            { id: '4', name: 'XII TKJ' }
        ];

        // Add default subjects second (depends on classes)
        this.state.subjects = [
            {
                id: '1',
                name: 'Mathematics',
                teachers: [], // Initially empty to avoid circular dependency
                totalHours: 6,
                allowedClasses: ['X IPA1', 'X IPA2', 'XI GPT'],
                specialRequirements: {
                    requiredDay: null,
                    requiredHour: null,
                    needsLab: false,
                    isPractical: false
                }
            },
            {
                id: '2',
                name: 'Physics',
                teachers: [], // Initially empty to avoid circular dependency
                totalHours: 4,
                allowedClasses: ['X IPA1', 'X IPA2', 'XI GPT'],
                specialRequirements: {
                    requiredDay: null,
                    requiredHour: null,
                    needsLab: true,
                    isPractical: true,
                    practicalMinHours: 4,
                    practicalMaxHours: 4
                }
            },
            {
                id: '3',
                name: 'Indonesian',
                teachers: [], // Initially empty to avoid circular dependency
                totalHours: 4,
                allowedClasses: [],
                specialRequirements: {
                    requiredDay: 'friday',
                    requiredHour: 1,
                    needsLab: false,
                    isPractical: false
                }
            },
            {
                id: '4',
                name: 'Biology',
                teachers: [], // Initially empty to avoid circular dependency
                totalHours: 4,
                allowedClasses: ['X IPA1', 'X IPA2', 'XI GPT'],
                specialRequirements: {
                    requiredDay: null,
                    requiredHour: null,
                    needsLab: true,
                    isPractical: false
                }
            },
            {
                id: '5',
                name: 'Chemistry',
                teachers: [], // Initially empty to avoid circular dependency
                totalHours: 4,
                allowedClasses: ['X IPA1', 'X IPA2', 'XI GPT'],
                specialRequirements: {
                    requiredDay: null,
                    requiredHour: null,
                    needsLab: true,
                    isPractical: false
                }
            }
        ];

        // Add default teachers last (depends on subjects that exist)
        this.state.teachers = [
            {
                id: '1',
                name: 'Dr. Ahmad Santoso',
                subjects: ['Mathematics', 'Physics'], // Now we can reference existing subjects
                preferences: {
                    notMorning: false,
                    notLast: true,
                    notDays: ['friday'],
                    maxConsecutive: 4,
                    breakHours: 1
                }
            },
            {
                id: '2',
                name: 'Dr. Siti Nurhaliza',
                subjects: ['Indonesian'], // Only reference existing subjects
                preferences: {
                    notMorning: true,
                    notLast: false,
                    notDays: [],
                    maxConsecutive: 3,
                    breakHours: 1
                }
            },
            {
                id: '3',
                name: 'Prof. Bambang Kurniawan',
                subjects: ['Biology', 'Chemistry'], // Reference existing subjects
                preferences: {
                    notMorning: false,
                    notLast: false,
                    notDays: ['monday'],
                    maxConsecutive: 4,
                    breakHours: 2
                }
            }
        ];

        // Now update the subjects to reference the teachers
        this.state.subjects = this.state.subjects.map(subject => {
            if (subject.name === 'Mathematics' || subject.name === 'Physics') {
                return { ...subject, teachers: ['Dr. Ahmad Santoso'] };
            } else if (subject.name === 'Indonesian') {
                return { ...subject, teachers: ['Dr. Siti Nurhaliza'] };
            } else if (subject.name === 'Biology' || subject.name === 'Chemistry') {
                return { ...subject, teachers: ['Prof. Bambang Kurniawan'] };
            }
            return subject;
        });

        // Update scheduleConfig to include day-specific hours if not present
        if (!this.state.scheduleConfig.hasOwnProperty('useDaySpecificHours')) {
            this.state.scheduleConfig.useDaySpecificHours = false;
            this.state.scheduleConfig.daySpecificHours = null;
        }

        // Update scheduleConfig to include day hour time configuration if not present
        if (!this.state.scheduleConfig.hasOwnProperty('useDayHourTimeConfig')) {
            this.state.scheduleConfig.useDayHourTimeConfig = false;
            this.state.scheduleConfig.dayHourTimeConfig = null;
        }

        // Add default rooms
        this.state.rooms = [
            { id: '1', name: 'A1.01', capacity: 30, type: 'regular', hasEquipment: false },
            { id: '2', name: 'A1.02', capacity: 30, type: 'regular', hasEquipment: false },
            { id: '3', name: 'Lab Fisika', capacity: 24, type: 'laboratory', hasEquipment: true },
            { id: '4', name: 'Lab Kimia', capacity: 24, type: 'laboratory', hasEquipment: true },
            { id: '5', name: 'Lab Biologi', capacity: 24, type: 'laboratory', hasEquipment: true },
            { id: '6', name: 'Lab Komputer', capacity: 20, type: 'computer_lab', hasEquipment: true }
        ];
    }

    initUI() {
        this.ui.renderClasses(this.state.classes);
        this.ui.renderTeachers(this.state.teachers);
        this.ui.renderSubjects(this.state.subjects);
        this.ui.renderRooms(this.state.rooms);
        this.ui.updateScheduleConfig(this.state.scheduleConfig);
        this.ui.updateScheduleViewOptions(this.state.classes);
        this.ui.setDarkMode(this.state.isDarkMode);
        this.updateDropdowns(); // Populate dropdowns after UI is initialized
    }

    setupEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Dark mode toggle
        document.getElementById('darkModeToggle').addEventListener('click', () => {
            this.toggleDarkMode();
        });

        // Class management
        document.getElementById('addClassBtn').addEventListener('click', () => {
            this.addClass();
        });

        // Teacher management
        document.getElementById('addTeacherBtn').addEventListener('click', () => {
            this.addTeacher();
        });

        // Populate dropdowns with available entities
        this.updateDropdowns();

        // Subject management
        document.getElementById('addSubjectBtn').addEventListener('click', () => {
            this.addSubject();
        });

        // Configuration
        document.getElementById('saveConfigBtn').addEventListener('click', () => {
            this.saveConfiguration();
        });

        // Schedule generation
        document.getElementById('generateScheduleBtn').addEventListener('click', () => {
            this.generateSchedule();
        });

        // Schedule rendering
        document.getElementById('renderScheduleBtn').addEventListener('click', () => {
            this.renderSchedule();
        });

        // Export buttons
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('importBtn').addEventListener('click', () => {
            // Trigger the hidden file input
            document.getElementById('importFile').click();
        });

        // Handle file input for importing
        document.getElementById('importFile').addEventListener('change', (e) => {
            this.handleFileImport(e.target.files[0]);
        });

        // Add event listener for validating schedule for conflicts
        document.getElementById('validateScheduleBtn')?.addEventListener('click', () => {
            this.validateSchedule();
        });

        // Optimization controls
        document.getElementById('startGaBtn').addEventListener('click', () => {
            this.startCP();
        });

        document.getElementById('stopGaBtn').addEventListener('click', () => {
            this.stopCP();
        });

        document.getElementById('resetGaBtn').addEventListener('click', () => {
            this.resetCP();
        });

        // Export schedule buttons
        document.getElementById('exportScheduleBtn').addEventListener('click', () => {
            this.exportSchedule();
        });

        document.getElementById('exportImageBtn').addEventListener('click', () => {
            this.exportScheduleAsImage();
        });

        document.getElementById('exportPDFBtn').addEventListener('click', () => {
            this.exportScheduleAsPDF();
        });

        // Checkbox event listeners
        document.getElementById('requiredDay').addEventListener('change', (e) => {
            document.getElementById('requiredDayValue').disabled = !e.target.checked;
        });

        document.getElementById('requiredHour').addEventListener('change', (e) => {
            document.getElementById('requiredHourValue').disabled = !e.target.checked;
        });

        document.getElementById('isPractical').addEventListener('change', (e) => {
            document.getElementById('practicalOptions').style.display = e.target.checked ? 'block' : 'none';
        });

        // Day-specific hours event listener
        document.getElementById('useDaySpecificHours').addEventListener('change', (e) => {
            document.getElementById('daySpecificConfig').style.display = e.target.checked ? 'block' : 'none';
        });

        // Day hour time configuration event listener
        document.getElementById('useDayHourTimeConfig').addEventListener('change', (e) => {
            document.getElementById('dayHourTimeConfig').style.display = e.target.checked ? 'block' : 'none';
            // Refresh time inputs when enabled
            if (e.target.checked) {
                this.updateDayHourTimeInputs();
            }
        });

        // Detailed teacher availability event listener
        document.getElementById('useDetailedAvailability').addEventListener('change', (e) => {
            document.getElementById('detailedAvailability').style.display = e.target.checked ? 'block' : 'none';
        });

        // Room management
        document.getElementById('addRoomBtn').addEventListener('click', () => {
            this.addRoom();
        });

        // Backup and restore event listeners
        document.getElementById('backupDataBtn').addEventListener('click', () => {
            this.backupData();
        });

        document.getElementById('restoreDataBtn').addEventListener('click', () => {
            this.restoreData();
        });

        // Update window.app reference for UI
        window.app = this;
    }

    // Update day hour time inputs for each day
    updateDayHourTimeInputs() {
        const dayHourTimeInputs = document.getElementById('dayHourTimeInputs');
        if (!dayHourTimeInputs) return;

        // Days of the week
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        let inputsHtml = '';

        for (let i = 0; i < days.length; i++) {
            const day = days[i];
            const dayName = dayNames[i];

            // Get number of hours for this day
            let hoursCount = 8; // default
            if (this.state.scheduleConfig.useDaySpecificHours && this.state.scheduleConfig.daySpecificHours) {
                hoursCount = this.state.scheduleConfig.daySpecificHours[day] || this.state.scheduleConfig.hoursPerDay || 8;
            } else {
                hoursCount = this.state.scheduleConfig.hoursPerDay || 8;
            }

            // Add day header
            inputsHtml += `<h5>${dayName}</h5>`;

            // Add time inputs for each hour of the day
            for (let hour = 1; hour <= hoursCount; hour++) {
                // Get saved values or defaults
                const key = `${day}_${hour}`;
                const savedStart = this.state.scheduleConfig.dayHourTimeConfig?.[`${key}_start`];
                const savedEnd = this.state.scheduleConfig.dayHourTimeConfig?.[`${key}_end`];

                const startTime = savedStart || this.getDefaultTime(hour, 0); // Start at 7:00 AM
                const endTime = savedEnd || this.getDefaultTime(hour, 45); // 45 min duration

                inputsHtml += `
                    <div class="form-row" style="margin-bottom: 8px;">
                        <div class="form-group" style="flex: 0 0 100px;">
                            <label>Hour ${hour}:</label>
                        </div>
                        <div class="form-group">
                            <input type="time" id="time_${day}_${hour}_start" value="${startTime}" placeholder="Start time">
                        </div>
                        <div class="form-group">
                            <input type="time" id="time_${day}_${hour}_end" value="${endTime}" placeholder="End time">
                        </div>
                    </div>
                `;
            }

            // Add a small separator between days
            inputsHtml += '<hr style="margin: 10px 0;">';
        }

        dayHourTimeInputs.innerHTML = inputsHtml;
    }

    // Get default time based on hour and offset
    getDefaultTime(hour, durationMins = 45) {
        // Start time: 7:00 AM
        const startHour = 7;
        const startMinute = 0;

        // Calculate offset: each hour starts after previous duration + 5 min break
        let totalOffsetMins = 0;
        for (let h = 1; h < hour; h++) {
            totalOffsetMins += 45 + 5; // 45 min class + 5 min break
        }

        // Calculate the actual time
        let totalMinutes = startHour * 60 + startMinute + totalOffsetMins;
        const actualHour = Math.floor(totalMinutes / 60);
        const actualMinute = totalMinutes % 60;

        // Format as HH:MM
        const formattedHour = actualHour.toString().padStart(2, '0');
        const formattedMinute = actualMinute.toString().padStart(2, '0');

        return `${formattedHour}:${formattedMinute}`;
    }
    
    switchTab(tabName) {
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });

        // Deactivate all tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Show selected tab content
        document.getElementById(tabName).classList.add('active');

        // Activate selected tab button
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    }
    
    toggleDarkMode() {
        this.state.isDarkMode = !this.state.isDarkMode;
        this.ui.setDarkMode(this.state.isDarkMode);
        this.saveData();
    }
    
    addClass() {
        const className = document.getElementById('className').value.trim();
        if (!className) {
            alert('Please enter a class name');
            return;
        }
        
        const newClass = {
            id: Date.now().toString(),
            name: className
        };
        
        this.state.classes.push(newClass);
        this.ui.renderClasses(this.state.classes);
        document.getElementById('className').value = '';
        this.saveData();
    }
    
    addTeacher() {
        const name = document.getElementById('teacherName').value.trim();

        // Get selected subjects from the multiselect
        const selectedSubjects = Array.from(document.getElementById('teacherSubjects').selectedOptions)
            .map(option => option.value.trim())
            .filter(s => s);

        if (!name) {
            alert('Please enter a teacher name');
            return;
        }

        // Get preferences
        const preferences = {
            notMorning: document.getElementById('notMorning').checked,
            notLast: document.getElementById('notLast').checked,
            notDays: Array.from(document.getElementById('notDays').selectedOptions)
                .map(option => option.value),
            maxConsecutive: parseInt(document.getElementById('maxConsecutive').value) || 4,
            breakHours: parseInt(document.getElementById('breakHours').value) || 1,
            useDetailedAvailability: document.getElementById('useDetailedAvailability').checked,
            detailedAvailability: {
                monday: Array.from(document.getElementById('mondayAvailability').selectedOptions)
                    .map(option => parseInt(option.value)),
                tuesday: Array.from(document.getElementById('tuesdayAvailability').selectedOptions)
                    .map(option => parseInt(option.value)),
                wednesday: Array.from(document.getElementById('wednesdayAvailability').selectedOptions)
                    .map(option => parseInt(option.value)),
                thursday: Array.from(document.getElementById('thursdayAvailability').selectedOptions)
                    .map(option => parseInt(option.value)),
                friday: Array.from(document.getElementById('fridayAvailability').selectedOptions)
                    .map(option => parseInt(option.value)),
                saturday: Array.from(document.getElementById('saturdayAvailability').selectedOptions)
                    .map(option => parseInt(option.value))
            }
        };

        const newTeacher = {
            id: Date.now().toString(),
            name,
            subjects: selectedSubjects,
            preferences
        };

        this.state.teachers.push(newTeacher);

        // Update subjects to include this teacher
        this.state.subjects = this.state.subjects.map(subject => {
            if (selectedSubjects.includes(subject.name)) {
                const updatedTeachers = [...subject.teachers, name];
                // Remove duplicates
                const uniqueTeachers = [...new Set(updatedTeachers)];
                return { ...subject, teachers: uniqueTeachers };
            }
            return subject;
        });

        this.refreshUI(); // Refresh UI and dropdowns since new teacher is available

        // Reset form
        document.getElementById('teacherName').value = '';
        const teacherSubjectsSelect = document.getElementById('teacherSubjects');
        for (let i = 0; i < teacherSubjectsSelect.options.length; i++) {
            teacherSubjectsSelect.options[i].selected = false;
        }
        document.getElementById('notMorning').checked = false;
        document.getElementById('notLast').checked = false;
        document.getElementById('notDays').selectedIndex = -1;
        document.getElementById('useDetailedAvailability').checked = false;
        document.getElementById('detailedAvailability').style.display = 'none';
        // Clear all availability selections
        ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].forEach(day => {
            const select = document.getElementById(`${day}Availability`);
            if (select) {
                Array.from(select.options).forEach(option => option.selected = false);
            }
        });
        document.getElementById('maxConsecutive').value = 4;
        document.getElementById('breakHours').value = 1;

        this.saveData();
    }
    
    addSubject() {
        const name = document.getElementById('subjectName').value.trim();

        // Get selected teachers from the multiselect
        const selectedTeachers = Array.from(document.getElementById('subjectTeachers').selectedOptions)
            .map(option => option.value.trim())
            .filter(t => t);

        if (!name) {
            alert('Please enter a subject name');
            return;
        }

        // Get special requirements
        const specialRequirements = {
            requiredDay: document.getElementById('requiredDay').checked ?
                document.getElementById('requiredDayValue').value : null,
            requiredHour: document.getElementById('requiredHour').checked ?
                parseInt(document.getElementById('requiredHourValue').value) : null,
            needsLab: document.getElementById('needsLab').checked,
            isPractical: document.getElementById('isPractical').checked,
            practicalMinHours: parseInt(document.getElementById('practicalMinHours').value) || 4,
            practicalMaxHours: parseInt(document.getElementById('practicalMaxHours').value) || 6
        };

        // Get selected allowed classes from the multiselect
        const selectedAllowedClasses = Array.from(document.getElementById('allowedClasses').selectedOptions)
            .map(option => option.value.trim())
            .filter(c => c);

        const newSubject = {
            id: Date.now().toString(),
            name,
            teachers: selectedTeachers,
            totalHours: parseInt(document.getElementById('totalHours').value) || 4,
            allowedClasses: selectedAllowedClasses,
            specialRequirements
        };

        this.state.subjects.push(newSubject);

        // Update teachers to include this subject
        this.state.teachers = this.state.teachers.map(teacher => {
            if (selectedTeachers.includes(teacher.name)) {
                const updatedSubjects = [...teacher.subjects, name];
                // Remove duplicates
                const uniqueSubjects = [...new Set(updatedSubjects)];
                return { ...teacher, subjects: uniqueSubjects };
            }
            return teacher;
        });

        this.refreshUI(); // Refresh UI and dropdowns since new subject is available

        // Reset form
        document.getElementById('subjectName').value = '';
        const subjectTeachersSelect = document.getElementById('subjectTeachers');
        for (let i = 0; i < subjectTeachersSelect.options.length; i++) {
            subjectTeachersSelect.options[i].selected = false;
        }
        const allowedClassesSelect = document.getElementById('allowedClasses');
        for (let i = 0; i < allowedClassesSelect.options.length; i++) {
            allowedClassesSelect.options[i].selected = false;
        }
        document.getElementById('totalHours').value = 4;
        document.getElementById('requiredDay').checked = false;
        document.getElementById('requiredHour').checked = false;
        document.getElementById('requiredDayValue').disabled = true;
        document.getElementById('requiredHourValue').disabled = true;
        document.getElementById('needsLab').checked = false;
        document.getElementById('isPractical').checked = false;
        document.getElementById('practicalOptions').style.display = 'none';

        this.saveData();
    }

    addRoom() {
        const name = document.getElementById('roomName').value.trim();
        const capacity = parseInt(document.getElementById('roomCapacity').value) || 30;
        const type = document.getElementById('roomType').value;
        const hasEquipment = document.getElementById('roomHasEquipment').checked;

        if (!name) {
            alert('Please enter a room name');
            return;
        }

        const newRoom = {
            id: Date.now().toString(),
            name,
            capacity,
            type,
            hasEquipment
        };

        this.state.rooms.push(newRoom);
        this.ui.renderRooms(this.state.rooms);

        // Reset form
        document.getElementById('roomName').value = '';
        document.getElementById('roomCapacity').value = 30;
        document.getElementById('roomType').value = 'regular';
        document.getElementById('roomHasEquipment').checked = false;

        this.saveData();
    }

    // Update dropdowns with available entities
    updateDropdowns() {
        // Populate teacher subjects dropdown
        const teacherSubjectsSelect = document.getElementById('teacherSubjects');
        if (teacherSubjectsSelect) {
            // Clear existing options
            teacherSubjectsSelect.innerHTML = '';

            // Add all subjects as options
            this.state.subjects.forEach(subject => {
                const option = document.createElement('option');
                option.value = subject.name;
                option.textContent = subject.name;
                teacherSubjectsSelect.appendChild(option);
            });
        }

        // Populate subject teachers dropdown
        const subjectTeachersSelect = document.getElementById('subjectTeachers');
        if (subjectTeachersSelect) {
            // Clear existing options
            subjectTeachersSelect.innerHTML = '';

            // Add all teachers as options
            this.state.teachers.forEach(teacher => {
                const option = document.createElement('option');
                option.value = teacher.name;
                option.textContent = teacher.name;
                subjectTeachersSelect.appendChild(option);
            });
        }

        // Populate allowed classes dropdown
        const allowedClassesSelect = document.getElementById('allowedClasses');
        if (allowedClassesSelect) {
            // Clear existing options
            allowedClassesSelect.innerHTML = '';

            // Add all classes as options
            this.state.classes.forEach(cls => {
                const option = document.createElement('option');
                option.value = cls.name;
                option.textContent = cls.name;
                allowedClassesSelect.appendChild(option);
            });
        }

        // Populate room dropdowns if they exist on the page
        const roomDropdowns = document.querySelectorAll('select[data-room-dropdown]');
        roomDropdowns.forEach(dropdown => {
            // Clear existing options
            dropdown.innerHTML = '';

            // Add all rooms as options
            this.state.rooms.forEach(room => {
                const option = document.createElement('option');
                option.value = room.id;
                option.textContent = `${room.name} (${room.type})`;
                dropdown.appendChild(option);
            });
        });
    }

    // Refresh UI and dropdowns after any change
    refreshUI() {
        // Call the UI rendering methods to refresh the lists
        this.ui.renderClasses(this.state.classes);
        this.ui.renderTeachers(this.state.teachers);
        this.ui.renderSubjects(this.state.subjects);
        this.ui.renderRooms(this.state.rooms);
        this.updateDropdowns(); // Refresh dropdowns
    }

    deleteRoom(id) {
        // First, remove the room from the rooms array
        const roomIndex = this.state.rooms.findIndex(r => r.id === id);
        if (roomIndex === -1) {
            console.error('Room not found');
            return;
        }

        this.state.rooms.splice(roomIndex, 1);

        // Clean up any schedule that references this room
        if (this.state.currentSchedule) {
            this.cleanScheduleReferences();
        }

        this.refreshUI(); // Refresh UI and dropdowns since room was removed
        this.saveData();
    }

    saveConfiguration() {
        const daysPerWeek = parseInt(document.querySelector('input[name="daysOption"]:checked').value);
        const useDaySpecificHours = document.getElementById('useDaySpecificHours').checked;
        const useDayHourTimeConfig = document.getElementById('useDayHourTimeConfig').checked;
        const defaultHoursPerDay = parseInt(document.getElementById('hoursPerDay').value) || 8;

        let hoursPerDay = defaultHoursPerDay;
        let daySpecificHours = null;
        let dayHourTimeConfig = null;

        if (useDaySpecificHours) {
            daySpecificHours = {
                monday: parseInt(document.getElementById('mondayHours').value) || 8,
                tuesday: parseInt(document.getElementById('tuesdayHours').value) || 8,
                wednesday: parseInt(document.getElementById('wednesdayHours').value) || 8,
                thursday: parseInt(document.getElementById('thursdayHours').value) || 8,
                friday: parseInt(document.getElementById('fridayHours').value) || 6,  // Default shorter Friday
                saturday: parseInt(document.getElementById('saturdayHours').value) || 8
            };
        } else {
            daySpecificHours = null;
        }

        // Collect day hour time configuration if enabled
        if (useDayHourTimeConfig) {
            dayHourTimeConfig = {};
            const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

            for (const day of days) {
                let hoursCount = 8; // default
                if (useDaySpecificHours && daySpecificHours) {
                    hoursCount = daySpecificHours[day] || defaultHoursPerDay || 8;
                } else {
                    hoursCount = defaultHoursPerDay || 8;
                }

                for (let hour = 1; hour <= hoursCount; hour++) {
                    const startInput = document.getElementById(`time_${day}_${hour}_start`);
                    const endInput = document.getElementById(`time_${day}_${hour}_end`);

                    if (startInput && endInput) {
                        const key = `${day}_${hour}`;
                        dayHourTimeConfig[`${key}_start`] = startInput.value;
                        dayHourTimeConfig[`${key}_end`] = endInput.value;
                    }
                }
            }
        }

        const breakSlots = document.getElementById('breakSlots').value
            .split(',').map(s => s.trim()).filter(s => s);

        const optimizationConfig = {
            maxSolutionsToTry: parseInt(document.getElementById('maxSolutionsToTry').value) || 1000,
            timeoutSeconds: parseInt(document.getElementById('timeoutSeconds').value) || 60,
            optimizationStrategy: document.getElementById('optimizationStrategy').value || 'best_fit',
            solutionQuality: document.getElementById('solutionQuality').value || 'balanced'
        };

        this.state.scheduleConfig = {
            ...this.state.scheduleConfig,
            daysPerWeek,
            hoursPerDay: defaultHoursPerDay, // Store default hours
            daySpecificHours, // Store day-specific hours if enabled
            useDaySpecificHours, // Store flag
            useDayHourTimeConfig, // Store day hour time config flag
            dayHourTimeConfig, // Store day hour time configuration
            breakSlots,
            ...optimizationConfig
        };

        this.saveData();
        alert('Configuration saved successfully!');
    }
    
    generateSchedule() {
        // Use Constraint Programming to generate schedule
        this.ui.updateStatus('status', 'Generating schedule with Constraint Programming...');

        try {
            // Create schedule data for CP
            const scheduleData = {
                classes: this.state.classes,
                teachers: this.state.teachers,
                subjects: this.state.subjects,
                config: this.state.scheduleConfig
            };

            // Run CP
            const result = this.cp.solve(scheduleData);

            if (result && result.bestSchedule) {
                this.state.currentSchedule = result.bestSchedule;
                this.ui.updateStatus('status', result.message + ` Fitness: ${result.bestFitness.toFixed(4)}`);
                this.saveData();
            } else {
                this.ui.updateStatus('status', result.message || 'Failed to generate schedule');
            }
        } catch (error) {
            console.error('Error generating schedule:', error);
            this.ui.updateStatus('status', 'Error generating schedule: ' + error.message);
        }
    }
    
    renderSchedule() {
        if (!this.state.currentSchedule) {
            alert('No schedule generated yet. Please generate a schedule first.');
            return;
        }
        
        const viewType = document.getElementById('scheduleView').value;
        const selectedClass = document.getElementById('selectedClass').value;
        
        if (viewType === 'class' && !selectedClass) {
            alert('Please select a class to view its schedule.');
            return;
        }
        
        this.ui.renderScheduleTable(this.state.currentSchedule, viewType, selectedClass);
    }
    
    startCP() {
        // Mulai optimasi jadwal
        document.getElementById('startGaBtn').disabled = true;
        document.getElementById('stopGaBtn').disabled = false;

        this.ui.updateStatus('gaStatus', 'Optimasi penjadwalan sedang berjalan...');

        // Jalankan optimasi di latar belakang
        setTimeout(() => {
            this.generateSchedule();
            document.getElementById('startGaBtn').disabled = false;
            document.getElementById('stopGaBtn').disabled = true;
            this.ui.updateStatus('gaStatus', 'Optimasi penjadwalan selesai');
        }, 100);
    }

    stopCP() {
        // Hentikan optimasi jadwal
        document.getElementById('startGaBtn').disabled = false;
        document.getElementById('stopGaBtn').disabled = true;
        this.ui.updateStatus('gaStatus', 'Optimasi jadwal dihentikan');
    }

    resetCP() {
        this.state.currentSchedule = null;
        this.ui.updateStatus('status', 'Jadwal diatur ulang');
        this.ui.updateStatus('gaStatus', 'Optimasi jadwal direset');
    }
    
    exportData() {
        this.storage.exportData();
    }
    
    importData() {
        const fileInput = document.getElementById('importFile');
        fileInput.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const importedData = JSON.parse(event.target.result);
                        this.state = { ...this.state, ...importedData };
                        this.initUI();
                        this.saveData();
                        alert('Data imported successfully!');
                    } catch (error) {
                        alert('Error importing data: ' + error.message);
                    }
                };
                reader.readAsText(file);
            }
        };
        fileInput.click();
    }

    deleteTeacher(id) {
        // First, remove the teacher from the teachers array
        const teacherIndex = this.state.teachers.findIndex(t => t.id === id);
        if (teacherIndex === -1) {
            console.error('Teacher not found');
            return;
        }

        const deletedTeacher = this.state.teachers[teacherIndex];
        this.state.teachers.splice(teacherIndex, 1);

        // Remove this teacher from all subjects that reference them
        this.state.subjects = this.state.subjects.map(subject => {
            const updatedTeachers = subject.teachers.filter(teacherName => teacherName !== deletedTeacher.name);
            return {
                ...subject,
                teachers: updatedTeachers
            };
        });

        this.ui.renderTeachers(this.state.teachers);
        this.ui.renderSubjects(this.state.subjects);
        this.saveData();
    }

    deleteSubject(id) {
        // First, remove the subject from the subjects array
        const subjectIndex = this.state.subjects.findIndex(s => s.id === id);
        if (subjectIndex === -1) {
            console.error('Subject not found');
            return;
        }

        const deletedSubject = this.state.subjects[subjectIndex];
        this.state.subjects.splice(subjectIndex, 1);

        // Remove this subject from all teachers that reference it
        this.state.teachers = this.state.teachers.map(teacher => {
            const updatedSubjects = teacher.subjects.filter(subjectName => subjectName !== deletedSubject.name);
            return {
                ...teacher,
                subjects: updatedSubjects
            };
        });

        this.ui.renderSubjects(this.state.subjects);
        this.ui.renderTeachers(this.state.teachers);
        this.saveData();
    }

    // Perform data integrity validation and cleanup
    validateDataIntegrity() {
        // Clean up subjects that reference non-existent teachers
        const existingTeacherNames = this.state.teachers.map(t => t.name);
        this.state.subjects = this.state.subjects.map(subject => {
            const validTeachers = subject.teachers.filter(t => existingTeacherNames.includes(t));
            return {
                ...subject,
                teachers: validTeachers
            };
        });

        // Clean up teachers that reference non-existent subjects
        const existingSubjectNames = this.state.subjects.map(s => s.name);
        this.state.teachers = this.state.teachers.map(teacher => {
            const validSubjects = teacher.subjects.filter(s => existingSubjectNames.includes(s));
            return {
                ...teacher,
                subjects: validSubjects
            };
        });

        // Clean up subjects that reference non-existent classes in allowedClasses
        const existingClassNames = this.state.classes.map(c => c.name);
        this.state.subjects = this.state.subjects.map(subject => {
            const validAllowedClasses = subject.allowedClasses.filter(className => existingClassNames.includes(className));
            return {
                ...subject,
                allowedClasses: validAllowedClasses
            };
        });

        // Clean up schedules that reference non-existent entities
        if (this.state.currentSchedule) {
            this.cleanScheduleReferences();
        }
    }

    // Clean up schedule references to non-existent teachers/subjects/rooms
    cleanScheduleReferences() {
        const existingTeacherNames = this.state.teachers.map(t => t.name);
        const existingSubjectNames = this.state.subjects.map(s => s.name);
        const existingClassIds = this.state.classes.map(c => c.id);
        const existingRoomIds = this.state.rooms.map(r => r.id);

        // First ensure all class schedules correspond to existing classes
        const classIdsInSchedule = Object.keys(this.state.currentSchedule || {});
        for (const classId of classIdsInSchedule) {
            if (!existingClassIds.includes(classId)) {
                // Remove schedule for non-existent class
                delete this.state.currentSchedule[classId];
            }
        }

        // Validate references within each class schedule
        if (this.state.currentSchedule) {
            for (const classId in this.state.currentSchedule) {
                const classSchedule = this.state.currentSchedule[classId];
                for (let day = 0; day < classSchedule.length; day++) {
                    for (let hour = 0; hour < classSchedule[day].length; hour++) {
                        const slot = classSchedule[day][hour];
                        if (slot) {
                            // Check if teacher exists
                            if (slot.teacherName && !existingTeacherNames.includes(slot.teacherName)) {
                                slot.teacherName = 'Unassigned';
                                slot.teacherId = null;
                            }

                            // Check if subject exists
                            if (slot.subjectName && !existingSubjectNames.includes(slot.subjectName)) {
                                slot.subjectName = 'Unassigned Subject';
                            }

                            // Check if room exists
                            if (slot.roomId && !existingRoomIds.includes(slot.roomId)) {
                                slot.roomId = null;
                                slot.roomName = 'Unassigned Room';
                            }
                        }
                    }
                }
            }
        }
    }

    deleteTeacher(id) {
        // First, remove the teacher from the teachers array
        const teacherIndex = this.state.teachers.findIndex(t => t.id === id);
        if (teacherIndex === -1) {
            console.error('Teacher not found');
            return;
        }

        const deletedTeacher = this.state.teachers[teacherIndex];
        this.state.teachers.splice(teacherIndex, 1);

        // Remove this teacher from all subjects that reference them
        this.state.subjects = this.state.subjects.map(subject => {
            const updatedTeachers = subject.teachers.filter(teacherName => teacherName !== deletedTeacher.name);
            return {
                ...subject,
                teachers: updatedTeachers
            };
        });

        // Clean up any schedule that references this teacher
        if (this.state.currentSchedule) {
            this.cleanScheduleReferences();
        }

        this.refreshUI(); // Refresh UI and dropdowns since teacher was removed
        this.saveData();
    }

    deleteSubject(id) {
        // First, remove the subject from the subjects array
        const subjectIndex = this.state.subjects.findIndex(s => s.id === id);
        if (subjectIndex === -1) {
            console.error('Subject not found');
            return;
        }

        const deletedSubject = this.state.subjects[subjectIndex];
        this.state.subjects.splice(subjectIndex, 1);

        // Remove this subject from all teachers that reference it
        this.state.teachers = this.state.teachers.map(teacher => {
            const updatedSubjects = teacher.subjects.filter(subjectName => subjectName !== deletedSubject.name);
            return {
                ...teacher,
                subjects: updatedSubjects
            };
        });

        // Clean up any schedule that references this subject
        if (this.state.currentSchedule) {
            this.cleanScheduleReferences();
        }

        this.refreshUI(); // Refresh UI and dropdowns since subject was removed
        this.saveData();
    }

    // Backup all data to a JSON file
    backupData() {
        // Run integrity validation before backup
        this.validateDataIntegrity();

        const backupData = {
            ...this.state,
            metadata: {
                backupDate: new Date().toISOString(),
                version: '1.0.0',
                description: 'SMK Schedule Generator Data Backup'
            }
        };

        const dataStr = JSON.stringify(backupData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

        const backupFileName = `smk_schedule_backup_${new Date().toISOString().slice(0, 10)}.json`;

        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', backupFileName);
        linkElement.click();

        alert('Data backed up successfully!');
    }

    // Restore data from a JSON file
    restoreData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';

        input.onchange = (event) => {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const importedData = JSON.parse(e.target.result);

                    // Validate the imported data structure
                    if (!this.validateImportedData(importedData)) {
                        throw new Error('Invalid backup data format');
                    }

                    // Restore the data
                    this.state = { ...this.state, ...importedData };

                    // Refresh UI
                    this.initUI();
                    this.saveData();

                    alert('Data restored successfully!');
                } catch (error) {
                    alert('Error restoring data: ' + error.message);
                    console.error('Restore error:', error);
                }
            };

            reader.onerror = () => {
                alert('Error reading backup file');
            };

            reader.readAsText(file);
        };

        input.click();
    }

    // Validate imported data structure (used for restore)
    validateImportedData(data) {
        // Check required properties
        if (
            !Array.isArray(data.classes) ||
            !Array.isArray(data.teachers) ||
            !Array.isArray(data.subjects) ||
            !Array.isArray(data.rooms) ||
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

        // Validate rooms
        for (const room of data.rooms) {
            if (
                typeof room.id !== 'string' ||
                typeof room.name !== 'string' ||
                typeof room.capacity !== 'number' ||
                typeof room.type !== 'string' ||
                typeof room.hasEquipment !== 'boolean'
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

    saveData() {
        // Run integrity validation before saving
        this.validateDataIntegrity();
        this.storage.saveAll(this.state);
    }

    // Export schedule as CSV
    exportSchedule() {
        if (!this.state.currentSchedule) {
            alert('No schedule to export');
            return;
        }

        const viewType = document.getElementById('scheduleView').value;
        const selectedClassId = document.getElementById('selectedClass').value;

        // Generate CSV based on view type
        let csvContent = '';

        if (viewType === 'class' && selectedClassId) {
            csvContent = this.generateClassScheduleCSV(selectedClassId);
        } else if (viewType === 'teacher') {
            csvContent = this.generateTeacherScheduleCSV();
        } else {
            csvContent = this.generateRoomScheduleCSV();
        }

        // Create download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `schedule_${viewType}_${new Date().toISOString().slice(0, 10)}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    generateClassScheduleCSV(classId) {
        const classSchedule = this.state.currentSchedule[classId];
        if (!classSchedule) return 'No schedule data';

        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const hoursPerDay = classSchedule[0] ? classSchedule[0].length : 0;

        let csv = 'Day/Hour,';
        for (let h = 1; h <= hoursPerDay; h++) {
            csv += `Hour ${h},`;
        }
        csv = csv.slice(0, -1) + '\n'; // Remove last comma and add newline

        for (let d = 0; d < classSchedule.length; d++) {
            csv += `${days[d]},`;
            for (let h = 0; h < classSchedule[d].length; h++) {
                const slot = classSchedule[d][h];
                if (slot) {
                    csv += `"${slot.subjectName} - ${slot.teacherName}",`;
                } else {
                    csv += 'Free,';
                }
            }
            csv = csv.slice(0, -1) + '\n'; // Remove last comma and add newline
        }

        return csv;
    }

    generateTeacherScheduleCSV() {
        // Group schedule by teacher
        const teacherSchedules = {};
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        for (const classId in this.state.currentSchedule) {
            const classSchedule = this.state.currentSchedule[classId];
            const className = this.state.classes.find(c => c.id === classId)?.name || 'Unknown';

            for (let day = 0; day < classSchedule.length; day++) {
                for (let hour = 0; hour < classSchedule[day].length; hour++) {
                    const slot = classSchedule[day][hour];
                    if (slot && slot.teacherId) {
                        const teacher = this.state.teachers.find(t => t.id === slot.teacherId);
                        if (teacher) {
                            const teacherId = teacher.id;
                            if (!teacherSchedules[teacherId]) {
                                teacherSchedules[teacherId] = {
                                    name: teacher.name,
                                    schedule: []
                                };
                            }

                            teacherSchedules[teacherId].schedule.push({
                                day: days[day],
                                hour: hour + 1,
                                className,
                                subjectName: slot.subjectName
                            });
                        }
                    }
                }
            }
        }

        let csv = 'Teacher,Class,Day,Hour,Subject\n';

        for (const teacherId in teacherSchedules) {
            const teacherData = teacherSchedules[teacherId];
            teacherData.schedule.forEach(slot => {
                csv += `"${teacherData.name}","${slot.className}","${slot.day}","${slot.hour}","${slot.subjectName}"\n`;
            });
        }

        return csv;
    }

    generateRoomScheduleCSV() {
        // For simplicity, we'll create a schedule showing class/subject/time conflicts
        let csv = 'Day,Hour,Class,Subject,Teacher\n';

        for (const classId in this.state.currentSchedule) {
            const classSchedule = this.state.currentSchedule[classId];
            const className = this.state.classes.find(c => c.id === classId)?.name || 'Unknown';
            const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

            for (let day = 0; day < classSchedule.length; day++) {
                for (let hour = 0; hour < classSchedule[day].length; hour++) {
                    const slot = classSchedule[day][hour];
                    if (slot) {
                        csv += `"${days[day]}","${hour + 1}","${className}","${slot.subjectName}","${slot.teacherName}"\n`;
                    }
                }
            }
        }

        return csv;
    }

    // Export schedule as image
    exportScheduleAsImage() {
        if (!this.state.currentSchedule) {
            alert('No schedule to export');
            return;
        }

        // Create a temporary HTML element to capture
        const scheduleContainer = document.getElementById('scheduleContainer');
        if (!scheduleContainer || scheduleContainer.innerHTML.trim() === '') {
            alert('Please render the schedule first');
            return;
        }

        // Use html2canvas library if available, otherwise show message
        if (typeof html2canvas !== 'undefined') {
            html2canvas(scheduleContainer).then(canvas => {
                const link = document.createElement('a');
                link.download = `schedule_${new Date().toISOString().slice(0, 10)}.png`;
                link.href = canvas.toDataURL();
                link.click();
            });
        } else {
            alert('Image export requires html2canvas library. Please implement it in your HTML.');
        }
    }

    // Export schedule as PDF
    exportScheduleAsPDF() {
        if (!this.state.currentSchedule) {
            alert('No schedule to export');
            return;
        }

        const { jsPDF } = window.jspdf;
        const viewType = document.getElementById('scheduleView').value;
        const selectedClassId = document.getElementById('selectedClass').value;

        // Create a new PDF document
        const doc = new jsPDF('landscape', 'pt', 'a4');
        const pageWidth = doc.internal.pageSize.width;
        let yPosition = 40;

        // Add title
        doc.setFontSize(18);
        doc.text(`Jadwal ${viewType.charAt(0).toUpperCase() + viewType.slice(1)}`, pageWidth / 2, yPosition, { align: 'center' });
        yPosition += 30;

        // Add date
        doc.setFontSize(10);
        doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString()}`, 40, yPosition);
        yPosition += 20;

        // Generate table data based on view type
        let tableData = [];
        let headers = [];

        if (viewType === 'class' && selectedClassId) {
            tableData = this.generateClassSchedulePDFData(selectedClassId);
            headers = ['Waktu', ...tableData.timeHeaders];
        } else if (viewType === 'teacher') {
            tableData = this.generateTeacherSchedulePDFData();
            headers = ['Guru', 'Kelas', 'Hari', 'Jam', 'Mata Pelajaran'];
        } else {
            tableData = this.generateRoomSchedulePDFData();
            headers = ['Hari', 'Jam', 'Kelas', 'Mata Pelajaran', 'Guru'];
        }

        // Add table to PDF
        if (viewType === 'class' && selectedClassId) {
            // Create class schedule table
            const className = this.getClassName(selectedClassId);
            doc.setFontSize(14);
            doc.text(`Kelas: ${className}`, 40, yPosition);
            yPosition += 25;

            // For class schedule, create the table using autotable
            doc.autoTable({
                head: [tableData.timeHeaders],
                body: tableData.body,
                startY: yPosition,
                theme: 'grid',
                headStyles: { fillColor: [59, 130, 246] }, // Primary color
                styles: {
                    fontSize: 9,
                    cellPadding: 5
                },
                margin: { left: 40, right: 40 }
            });
        } else {
            // For teacher or room schedule, use different format
            doc.autoTable({
                head: [headers],
                body: tableData,
                startY: yPosition,
                theme: 'grid',
                headStyles: { fillColor: [59, 130, 246] }, // Primary color
                styles: {
                    fontSize: 9,
                    cellPadding: 5
                },
                margin: { left: 40, right: 40 }
            });
        }

        // Save the PDF
        doc.save(`jadwal_${viewType}_${new Date().toISOString().slice(0, 10)}.pdf`);
    }

    // Generate PDF data for class schedule
    generateClassSchedulePDFData(classId) {
        const classSchedule = this.state.currentSchedule[classId];
        if (!classSchedule) return { timeHeaders: [], body: [] };

        const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const hoursPerDay = classSchedule[0] ? classSchedule[0].length : 0;
        const timeHeaders = [];

        // Generate headers for time slots
        for (let h = 1; h <= hoursPerDay; h++) {
            timeHeaders.push(`Jam ${h}`);
        }

        const body = [];
        for (let d = 0; d < classSchedule.length; d++) {
            const row = [days[d]];
            for (let h = 0; h < classSchedule[d].length; h++) {
                const slot = classSchedule[d][h];
                if (slot) {
                    const cellText = `${slot.subjectName}\n${slot.teacherName}${slot.roomName ? `\n(${slot.roomName})` : ''}`;
                    row.push(cellText);
                } else {
                    row.push('Kosong');
                }
            }
            body.push(row);
        }

        return { timeHeaders, body };
    }

    // Generate PDF data for teacher schedule
    generateTeacherSchedulePDFData() {
        const data = [];
        const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

        // Group schedule by teacher
        for (const classId in this.state.currentSchedule) {
            const classSchedule = this.state.currentSchedule[classId];
            const className = this.getClassName(classId);

            for (let day = 0; day < classSchedule.length; day++) {
                for (let hour = 0; hour < classSchedule[day].length; hour++) {
                    const slot = classSchedule[day][hour];
                    if (slot && slot.teacherName) {
                        data.push([
                            slot.teacherName,
                            className,
                            days[day],
                            `Jam ${hour + 1}`,
                            slot.subjectName + (slot.roomName ? ` (${slot.roomName})` : '')
                        ]);
                    }
                }
            }
        }

        return data;
    }

    // Generate PDF data for room schedule
    generateRoomSchedulePDFData() {
        const data = [];
        const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

        for (const classId in this.state.currentSchedule) {
            const classSchedule = this.state.currentSchedule[classId];
            const className = this.getClassName(classId);

            for (let day = 0; day < classSchedule.length; day++) {
                for (let hour = 0; hour < classSchedule[day].length; hour++) {
                    const slot = classSchedule[day][hour];
                    if (slot) {
                        data.push([
                            days[day],
                            `Jam ${hour + 1}`,
                            className,
                            slot.subjectName,
                            slot.teacherName
                        ]);
                    }
                }
            }
        }

        return data;
    }

    // Handle file import (both JSON and CSV)
    handleFileImport(file) {
        if (!file) return;

        // Determine file type by extension
        const fileExt = file.name.split('.').pop().toLowerCase();

        if (fileExt === 'json') {
            this.storage.importData(file)
                .then(importedData => {
                    this.state = { ...this.state, ...importedData };
                    this.initUI();
                    this.saveData();
                    alert('JSON data imported successfully!');
                })
                .catch(error => {
                    alert('Error importing JSON: ' + error.message);
                });
        } else if (fileExt === 'csv') {
            this.storage.importCSVData(file)
                .then(importedData => {
                    this.state = { ...this.state, ...importedData };
                    this.initUI();
                    this.saveData();
                    alert('CSV data imported successfully!');
                })
                .catch(error => {
                    alert('Error importing CSV: ' + error.message);
                });
        } else {
            alert('Unsupported file format. Please use JSON or CSV.');
        }
    }

    // Validate schedule for conflicts and issues
    validateSchedule() {
        if (!this.state.currentSchedule) {
            alert('No schedule to validate');
            return;
        }

        const results = this.checkScheduleConflicts();

        // Display results
        const validationResultsEl = document.getElementById('validationResults');
        if (validationResultsEl) {
            validationResultsEl.style.display = 'block';

            let html = '<h3>Hasil Validasi Jadwal</h3>';

            if (results.conflicts.length === 0) {
                html += '<div class="validation-success">✅ Tidak ada konflik ditemukan dalam jadwal</div>';
            } else {
                html += `<div class="validation-warning">⚠️ Ditemukan ${results.conflicts.length} konflik:</div><ul>`;
                results.conflicts.forEach(conflict => {
                    html += `<li>${conflict}</li>`;
                });
                html += '</ul>';
            }

            if (results.issues.length > 0) {
                html += `<div class="validation-info">ℹ️ Ditemukan ${results.issues.length} isu:</div><ul>`;
                results.issues.forEach(issue => {
                    html += `<li>${issue}</li>`;
                });
                html += '</ul>';
            }

            validationResultsEl.innerHTML = html;
        }

        return results;
    }

    // Check schedule for conflicts and issues
    checkScheduleConflicts() {
        const conflicts = [];
        const issues = [];
        const schedule = this.state.currentSchedule;
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        if (!schedule) return { conflicts, issues };

        // Check for teacher double-booking conflicts
        for (let day = 0; day < this.state.scheduleConfig.daysPerWeek; day++) {
            const hoursPerDay = this.getDayHours(day);

            for (let hour = 0; hour < hoursPerDay; hour++) {
                const teachersInSlot = {};

                for (const classId in schedule) {
                    if (schedule[classId][day] && schedule[classId][day][hour]) {
                        const slot = schedule[classId][day][hour];
                        if (slot.teacherName) {
                            if (teachersInSlot[slot.teacherName]) {
                                // Conflict: teacher double-booked
                                const existingSlot = teachersInSlot[slot.teacherName];
                                conflicts.push(
                                    `Konflik Guru: ${slot.teacherName} mengajar di dua kelas sekaligus ` +
                                    `pada ${days[day]}, Jam ${hour + 1}: ` +
                                    `${existingSlot.className} dan ${this.getClassName(classId)}`
                                );
                            } else {
                                teachersInSlot[slot.teacherName] = {
                                    className: this.getClassName(classId),
                                    subject: slot.subjectName
                                };
                            }
                        }

                        // Check for room double-booking conflicts
                        if (slot.roomId) {
                            const roomsInSlot = {};

                            for (const otherClassId in schedule) {
                                if (schedule[otherClassId] && schedule[otherClassId][day] &&
                                    schedule[otherClassId][day][hour] && otherClassId !== classId) {
                                    const otherSlot = schedule[otherClassId][day][hour];
                                    if (otherSlot.roomId === slot.roomId) {
                                        conflicts.push(
                                            `Konflik Ruang: Ruang ${this.getRoomName(slot.roomId)} digunakan oleh ` +
                                            `${this.getClassName(classId)} (${slot.subjectName}) dan ` +
                                            `${this.getClassName(otherClassId)} (${otherSlot.subjectName}) ` +
                                            `pada ${days[day]}, Jam ${hour + 1}`
                                        );
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Check for incomplete subject assignments
        for (const subject of this.state.subjects) {
            let totalAssigned = 0;

            for (const classId in schedule) {
                if (subject.allowedClasses.length === 0 ||
                    subject.allowedClasses.includes(this.getClassName(classId))) {

                    for (let day = 0; day < this.state.scheduleConfig.daysPerWeek; day++) {
                        const hoursPerDay = this.getDayHours(day);

                        for (let hour = 0; hour < hoursPerDay; hour++) {
                            if (schedule[classId][day] && schedule[classId][day][hour] &&
                                schedule[classId][day][hour].subjectName === subject.name) {
                                totalAssigned++;
                            }
                        }
                    }
                }
            }

            if (totalAssigned < subject.totalHours) {
                issues.push(
                    `Subjek ${subject.name} untuk kelas yang diizinkan belum mencapai total jam (${totalAssigned}/${subject.totalHours})`
                );
            }
        }

        return { conflicts, issues };
    }

    // Get class name by ID
    getClassName(classId) {
        const cls = this.state.classes.find(c => c.id === classId);
        return cls ? cls.name : 'Unknown Class';
    }

    // Get room name by ID
    getRoomName(roomId) {
        const room = this.state.rooms.find(r => r.id === roomId);
        return room ? room.name : 'Unknown Room';
    }

    // Get hours for a specific day based on config
    getDayHours(day) {
        const config = this.state.scheduleConfig;

        if (config.useDaySpecificHours && config.daySpecificHours) {
            const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            return config.daySpecificHours[dayNames[day]] || config.hoursPerDay || 8;
        } else {
            return config.hoursPerDay || 8;
        }
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ScheduleGeneratorApp();
});

// For PWA support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(error => console.log('SW registration failed'));
    });
}