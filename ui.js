// ui.js - UI Rendering and Interaction Management

export class UIManager {
    constructor() {
        this.initializeElements();
    }

    initializeElements() {
        // Status elements
        this.scheduleStatusEl = document.getElementById('scheduleStatus');
        this.optimizationStatusEl = document.getElementById('gaStatus'); // Keep the ID as is for compatibility
        
        // List containers
        this.classListEl = document.getElementById('classList');
        this.teacherListEl = document.getElementById('teacherList');
        this.subjectListEl = document.getElementById('subjectList');
        this.roomListEl = document.getElementById('roomList');

        // Schedule container
        this.scheduleContainerEl = document.getElementById('scheduleContainer');
        this.bestScheduleContainerEl = document.getElementById('bestScheduleContainer');
        
        // Dark mode elements
        this.body = document.body;
        this.darkModeToggle = document.getElementById('darkModeToggle');
    }

    // Render classes list
    renderClasses(classes) {
        if (!this.classListEl) return;
        
        this.classListEl.innerHTML = '';
        
        if (classes.length === 0) {
            this.classListEl.innerHTML = '<li class="empty-list">No classes added yet</li>';
            return;
        }
        
        classes.forEach(cls => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${cls.name}</span>
                <div class="item-actions">
                    <button class="btn btn-secondary" onclick="editClass('${cls.id}')">Edit</button>
                    <button class="btn btn-secondary" onclick="deleteClass('${cls.id}')">Delete</button>
                </div>
            `;
            this.classListEl.appendChild(li);
        });
        
        // Add edit and delete functionality
        window.editClass = (id) => {
            this.editClass(id);
        };
        window.deleteClass = (id) => {
            this.deleteClass(id);
        };
    }

    // Render teachers list
    renderTeachers(teachers) {
        if (!this.teacherListEl) return;
        
        this.teacherListEl.innerHTML = '';
        
        if (teachers.length === 0) {
            this.teacherListEl.innerHTML = '<li class="empty-list">No teachers added yet</li>';
            return;
        }
        
        // Get all subjects for validation
        const allSubjects = window.app?.state?.subjects || [];
        const allSubjectNames = allSubjects.map(s => s.name);

        teachers.forEach(teacher => {
            // Check for invalid subject references
            const invalidSubjects = teacher.subjects.filter(s => !allSubjectNames.includes(s));
            const hasInvalidSubjects = invalidSubjects.length > 0;

            const li = document.createElement('li');
            li.innerHTML = `
                <div>
                    <strong>${teacher.name}</strong><br>
                    <small>Subjects: ${teacher.subjects.join(', ')}${hasInvalidSubjects ? ` <span class="warning">(Invalid: ${invalidSubjects.join(', ')})</span>` : ''}</small><br>
                    <small>Preferences: ${this.formatPreferences(teacher.preferences)}</small>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary" onclick="editTeacher('${teacher.id}')">Edit</button>
                    <button class="btn btn-secondary" onclick="deleteTeacher('${teacher.id}')">Delete</button>
                </div>
            `;
            this.teacherListEl.appendChild(li);
        });
        
        // Add edit and delete functionality
        window.editTeacher = (id) => {
            this.editTeacher(id);
        };
        window.deleteTeacher = (id) => {
            this.deleteTeacher(id);
        };
    }

    // Format teacher preferences for display
    formatPreferences(preferences) {
        const prefs = [];

        if (preferences.notMorning) prefs.push('Not in morning');
        if (preferences.notLast) prefs.push('Not last period');
        if (preferences.notDays && preferences.notDays.length > 0) {
            prefs.push(`Not on ${preferences.notDays.join(', ')}`);
        }
        if (preferences.maxConsecutive) prefs.push(`${preferences.maxConsecutive} consecutive max`);

        if (preferences.useDetailedAvailability) {
            prefs.push('Uses detailed availability');
        }

        return prefs.length > 0 ? prefs.join(', ') : 'None';
    }

    // Render subjects list
    renderSubjects(subjects) {
        if (!this.subjectListEl) return;
        
        this.subjectListEl.innerHTML = '';
        
        if (subjects.length === 0) {
            this.subjectListEl.innerHTML = '<li class="empty-list">No subjects added yet</li>';
            return;
        }
        
        // Get all teachers for validation
        const allTeachers = window.app?.state?.teachers || [];
        const allTeacherNames = allTeachers.map(t => t.name);

        // Get all classes for validation
        const allClasses = window.app?.state?.classes || [];
        const allClassNames = allClasses.map(c => c.name);

        subjects.forEach(subject => {
            // Check for invalid teacher references
            const invalidTeachers = subject.teachers.filter(t => !allTeacherNames.includes(t));
            const hasInvalidTeachers = invalidTeachers.length > 0;

            // Check for invalid class references in allowedClasses
            const invalidClasses = subject.allowedClasses.filter(c => !allClassNames.includes(c));
            const hasInvalidClasses = invalidClasses.length > 0;

            const li = document.createElement('li');
            li.innerHTML = `
                <div>
                    <strong>${subject.name}</strong><br>
                    <small>Teachers: ${subject.teachers.join(', ')}${hasInvalidTeachers ? ` <span class="warning">(Invalid: ${invalidTeachers.join(', ')})</span>` : ''}</small><br>
                    <small>Classes: ${subject.allowedClasses.length > 0 ? subject.allowedClasses.join(', ') : 'All classes'}${hasInvalidClasses ? ` <span class="warning">(Invalid: ${invalidClasses.join(', ')})</span>` : ''}</small><br>
                    <small>Total Hours: ${subject.totalHours}</small><br>
                    <small>Requirements: ${this.formatSpecialRequirements(subject.specialRequirements)}</small>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary" onclick="editSubject('${subject.id}')">Edit</button>
                    <button class="btn btn-secondary" onclick="deleteSubject('${subject.id}')">Delete</button>
                </div>
            `;
            this.subjectListEl.appendChild(li);
        });
        
        // Add edit and delete functionality
        window.editSubject = (id) => {
            this.editSubject(id);
        };
        window.deleteSubject = (id) => {
            this.deleteSubject(id);
        };
    }

    // Render rooms list
    renderRooms(rooms) {
        if (!this.roomListEl) return;

        this.roomListEl.innerHTML = '';

        if (rooms.length === 0) {
            this.roomListEl.innerHTML = '<li class="empty-list">No rooms added yet</li>';
            return;
        }

        rooms.forEach(room => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div>
                    <strong>${room.name}</strong><br>
                    <small>Capacity: ${room.capacity}, Type: ${this.formatRoomType(room.type)}, Equipment: ${room.hasEquipment ? 'Yes' : 'No'}</small>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary" onclick="editRoom('${room.id}')">Edit</button>
                    <button class="btn btn-secondary" onclick="deleteRoom('${room.id}')">Delete</button>
                </div>
            `;
            this.roomListEl.appendChild(li);
        });

        // Add edit and delete functionality
        window.editRoom = (id) => {
            this.editRoom(id);
        };
        window.deleteRoom = (id) => {
            if (window.app) {
                window.app.deleteRoom(id);
            }
        };
    }

    // Format room type for display
    formatRoomType(type) {
        const typeMap = {
            'regular': 'Regular Room',
            'laboratory': 'Laboratory',
            'computer_lab': 'Computer Lab',
            'auditorium': 'Auditorium',
            'library': 'Library'
        };
        return typeMap[type] || type;
    }

    // Format special requirements for display
    formatSpecialRequirements(requirements) {
        const reqs = [];

        if (requirements.requiredDay) reqs.push(`Required day: ${requirements.requiredDay}`);
        if (requirements.requiredHour) reqs.push(`Required hour: ${requirements.requiredHour}`);
        if (requirements.needsLab) reqs.push('Needs lab');
        if (requirements.isPractical) reqs.push(`Practical: ${requirements.practicalMinHours}-${requirements.practicalMaxHours} hours`);

        return reqs.length > 0 ? reqs.join(', ') : 'None';
    }

    // Update schedule configuration UI
    updateScheduleConfig(config) {
        if (!config) return;

        // Set days option
        if (config.daysPerWeek === 5) {
            document.querySelector('input[value="5"]').checked = true;
        } else {
            document.querySelector('input[value="6"]').checked = true;
        }

        // Set hours per day
        const hoursInput = document.getElementById('hoursPerDay');
        if (hoursInput) hoursInput.value = config.hoursPerDay || 8;

        // Set day-specific hours if available
        if (config.useDaySpecificHours && config.daySpecificHours) {
            document.getElementById('useDaySpecificHours').checked = true;
            document.getElementById('daySpecificConfig').style.display = 'block';

            if (config.daySpecificHours.monday !== undefined) document.getElementById('mondayHours').value = config.daySpecificHours.monday;
            if (config.daySpecificHours.tuesday !== undefined) document.getElementById('tuesdayHours').value = config.daySpecificHours.tuesday;
            if (config.daySpecificHours.wednesday !== undefined) document.getElementById('wednesdayHours').value = config.daySpecificHours.wednesday;
            if (config.daySpecificHours.thursday !== undefined) document.getElementById('thursdayHours').value = config.daySpecificHours.thursday;
            if (config.daySpecificHours.friday !== undefined) document.getElementById('fridayHours').value = config.daySpecificHours.friday;
            if (config.daySpecificHours.saturday !== undefined) document.getElementById('saturdayHours').value = config.daySpecificHours.saturday;
        } else {
            document.getElementById('useDaySpecificHours').checked = false;
            document.getElementById('daySpecificConfig').style.display = 'none';
        }

        // Set day hour time configuration if available
        if (config.useDayHourTimeConfig && config.dayHourTimeConfig) {
            document.getElementById('useDayHourTimeConfig').checked = true;
            document.getElementById('dayHourTimeConfig').style.display = 'block';

            // Update the inputs container with the saved configuration if needed
            if (window.app) {
                window.app.updateDayHourTimeInputs();

                // After inputs are generated, set the values
                setTimeout(() => {
                    for (const key in config.dayHourTimeConfig) {
                        const value = config.dayHourTimeConfig[key];
                        const inputId = `time_${key}`;

                        const input = document.getElementById(inputId);
                        if (input) {
                            input.value = value;
                        }
                    }
                }, 100); // Small delay to ensure inputs are rendered
            }
        } else {
            document.getElementById('useDayHourTimeConfig').checked = false;
            document.getElementById('dayHourTimeConfig').style.display = 'none';
        }

        // Set break slots
        const breakInput = document.getElementById('breakSlots');
        if (breakInput) breakInput.value = config.breakSlots ? config.breakSlots.join(', ') : '';

        // Set Optimization config
        const maxSolutionsInput = document.getElementById('maxSolutionsToTry');
        const timeoutInput = document.getElementById('timeoutSeconds');
        const strategySelect = document.getElementById('optimizationStrategy');
        const qualitySelect = document.getElementById('solutionQuality');

        if (maxSolutionsInput) maxSolutionsInput.value = config.maxSolutionsToTry || 1000;
        if (timeoutInput) timeoutInput.value = config.timeoutSeconds || 60;
        if (strategySelect) strategySelect.value = config.optimizationStrategy || 'best_fit';
        if (qualitySelect) qualitySelect.value = config.solutionQuality || 'balanced';
    }

    // Update schedule view options (classes dropdown)
    updateScheduleViewOptions(classes) {
        const classSelect = document.getElementById('selectedClass');
        if (!classSelect) return;
        
        // Clear existing options except the first one
        classSelect.innerHTML = '<option value="">Select Class</option>';
        
        classes.forEach(cls => {
            const option = document.createElement('option');
            option.value = cls.id;
            option.textContent = cls.name;
            classSelect.appendChild(option);
        });
    }

    // Render schedule table
    renderScheduleTable(schedule, viewType = 'class', selectedClassId = null) {
        if (!this.scheduleContainerEl) return;

        if (!schedule) {
            this.scheduleContainerEl.innerHTML = '<p>No schedule to display</p>';
            return;
        }

        if (viewType === 'class' && !selectedClassId) {
            this.scheduleContainerEl.innerHTML = '<p>Please select a class to view its schedule</p>';
            return;
        }

        let tableHTML = '';

        if (viewType === 'class') {
            tableHTML = this.renderClassSchedule(schedule, selectedClassId);
        } else if (viewType === 'teacher') {
            tableHTML = this.renderTeacherSchedule(schedule);
        } else {
            tableHTML = this.renderRoomSchedule(schedule);
        }

        this.scheduleContainerEl.innerHTML = tableHTML;
    }

    // Render schedule for a specific class
    renderClassSchedule(schedule, classId) {
        const classData = schedule[classId];
        if (!classData) {
            return '<p>Selected class not found in schedule</p>';
        }

        // Get the class name
        let className = 'Unknown Class';
        if (window.app && window.app.state) {
            const cls = window.app.state.classes.find(c => c.id === classId);
            if (cls) className = cls.name;
        }

        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        // Determine hours per day based on configuration
        let hoursPerDay = [];
        if (window.app && window.app.state && window.app.state.scheduleConfig) {
            const config = window.app.state.scheduleConfig;
            if (config.useDaySpecificHours && config.daySpecificHours) {
                // Use day-specific hours
                for (let d = 0; d < classData.length; d++) {
                    const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                    hoursPerDay.push(config.daySpecificHours[dayNames[d]] || config.hoursPerDay);
                }
            } else {
                // Use default hours for all days
                const defaultHours = config.hoursPerDay || 8;
                hoursPerDay = Array(classData.length).fill(defaultHours);
            }
        } else {
            // Fallback to assuming same hours for all days
            const fallbackHours = classData[0] ? classData[0].length : 8;
            hoursPerDay = Array(classData.length).fill(fallbackHours);
        }

        // Get all valid subjects and teachers for validation
        const allSubjects = window.app?.state?.subjects || [];
        const allTeachers = window.app?.state?.teachers || [];
        const allSubjectNames = allSubjects.map(s => s.name);
        const allTeacherNames = allTeachers.map(t => t.name);

        let html = `<h3>Schedule for ${className}</h3>`;
        html += '<table class="schedule-table">';

        // Header - use max hours to determine columns
        const maxHours = Math.max(...hoursPerDay);
        html += '<tr><th>Day</th>';
        for (let h = 1; h <= maxHours; h++) {
            html += `<th>Hour ${h}</th>`;
        }
        html += '</tr>';

        // Schedule rows
        for (let d = 0; d < classData.length; d++) {
            html += `<tr><td><strong>${days[d]}</strong></td>`;
            for (let h = 0; h < hoursPerDay[d]; h++) {
                const slot = classData[d] && h < classData[d].length ? classData[d][h] : null;
                if (slot) {
                    // Check for conflicts
                    const hasConflict = this.checkForConflicts(schedule, classId, d, h, slot.teacherId);
                    const conflictClass = hasConflict ? 'conflict' : '';

                    // Check if subject and teacher are valid
                    const isInvalidSubject = !allSubjectNames.includes(slot.subjectName);
                    const isInvalidTeacher = slot.teacherName && !allTeacherNames.includes(slot.teacherName);

                    // Add warnings for invalid references
                    const cellContent = `${isInvalidSubject ? `<span class="warning">${slot.subjectName}</span>` : slot.subjectName}<br>
                                         <small>${isInvalidTeacher ? `<span class="warning">${slot.teacherName}</span>` : slot.teacherName}</small>
                                         ${slot.roomName ? `<small class="room-info">(${slot.roomName})</small>` : ''}`;

                    html += `<td class="schedule-cell ${conflictClass}">${cellContent}</td>`;
                } else {
                    html += '<td class="schedule-cell empty">Free</td>';
                }
            }
            // Fill remaining cells if this day has fewer hours than max
            for (let h = hoursPerDay[d]; h < maxHours; h++) {
                html += '<td class="schedule-cell disabled">-</td>';
            }
            html += '</tr>';
        }

        html += '</table>';
        return html;
    }

    // Check for conflicts (teacher double booking)
    checkForConflicts(schedule, classId, day, hour, teacherId) {
        if (!teacherId) return false;

        for (const otherClassId in schedule) {
            if (otherClassId === classId) continue; // Skip same class

            const otherClassSchedule = schedule[otherClassId];
            if (otherClassSchedule[day] && otherClassSchedule[day][hour] &&
                otherClassSchedule[day][hour].teacherId === teacherId) {
                return true; // Conflict found
            }
        }

        return false;
    }

    // Render schedule by teacher
    renderTeacherSchedule(schedule) {
        // Group classes by teacher
        const teacherSchedules = {};

        // Get all classes and teachers from the app state
        let allClasses = [];
        let allTeachers = [];
        if (window.app && window.app.state) {
            allClasses = window.app.state.classes;
            allTeachers = window.app.state.teachers;
        }

        // Build teacher schedules
        for (const classId in schedule) {
            const classSchedule = schedule[classId];
            const className = allClasses.find(c => c.id === classId)?.name || 'Unknown';

            for (let day = 0; day < classSchedule.length; day++) {
                for (let hour = 0; hour < classSchedule[day].length; hour++) {
                    const slot = classSchedule[day][hour];
                    if (slot && slot.teacherId) {
                        const teacher = allTeachers.find(t => t.id === slot.teacherId);
                        if (teacher) {
                            const teacherId = teacher.id;
                            if (!teacherSchedules[teacherId]) {
                                teacherSchedules[teacherId] = {
                                    name: teacher.name,
                                    schedule: {}
                                };
                            }

                            if (!teacherSchedules[teacherId].schedule[classId]) {
                                teacherSchedules[teacherId].schedule[classId] = [];
                            }

                            teacherSchedules[teacherId].schedule[classId].push({
                                day,
                                hour,
                                className,
                                subjectName: slot.subjectName
                            });
                        }
                    }
                }
            }
        }

        let html = '<h3>Teacher Schedules</h3>';

        for (const teacherId in teacherSchedules) {
            const teacherData = teacherSchedules[teacherId];
            html += `<h4>${teacherData.name}</h4>`;

            html += '<table class="schedule-table">';
            html += '<tr><th>Class</th><th>Day</th><th>Hour</th><th>Subject</th></tr>';

            for (const classId in teacherData.schedule) {
                const slots = teacherData.schedule[classId];
                const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

                slots.forEach((slot, idx) => {
                    html += `<tr>
                        <td>${slot.className}</td>
                        <td>${days[slot.day]}</td>
                        <td>${slot.hour + 1}</td>
                        <td>${slot.subjectName}</td>
                    </tr>`;
                });
            }

            html += '</table><br>';
        }

        return html;
    }

    // Render schedule by room
    renderRoomSchedule(schedule) {
        // This is a simplified implementation
        // In a real application, rooms would be tracked separately
        
        let html = '<h3>Room Schedule</h3>';
        html += '<p>Room scheduling requires additional configuration. This is a placeholder.</p>';
        
        // Group classes by time slots to identify potential room conflicts
        const timeSlotClasses = {};
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        
        for (const classId in schedule) {
            const classSchedule = schedule[classId];
            const className = window.app?.state?.classes?.find(c => c.id === classId)?.name || 'Unknown';
            
            for (let day = 0; day < classSchedule.length; day++) {
                for (let hour = 0; hour < classSchedule[day].length; hour++) {
                    const slot = classSchedule[day][hour];
                    if (slot) {
                        const timeKey = `${day}-${hour}`;
                        if (!timeSlotClasses[timeKey]) {
                            timeSlotClasses[timeKey] = [];
                        }
                        
                        timeSlotClasses[timeKey].push({
                            className,
                            subject: slot.subjectName,
                            teacher: slot.teacherName
                        });
                    }
                }
            }
        }
        
        html += '<div class="room-conflicts">';
        html += '<h4>Potential Room Conflicts by Time Slot</h4>';
        
        for (const timeKey in timeSlotClasses) {
            const [day, hour] = timeKey.split('-');
            const classesInSlot = timeSlotClasses[timeKey];
            
            if (classesInSlot.length > 1) {
                html += `<div class="conflict-item">
                    <h5>${days[day]} - Hour ${parseInt(hour) + 1} (${classesInSlot.length} classes)</h5>
                    <ul>`;
                
                classesInSlot.forEach(cls => {
                    html += `<li><strong>${cls.className}</strong>: ${cls.subject} - ${cls.teacher}</li>`;
                });
                
                html += '</ul></div>';
            }
        }
        
        html += '</div>';
        return html;
    }

    // Update status message
    updateStatus(type, message) {
        switch (type) {
            case 'status':
                if (this.scheduleStatusEl) {
                    this.scheduleStatusEl.innerHTML = `<p>${message}</p>`;
                }
                break;
            case 'gaStatus':  // Keep case name for compatibility
            case 'optimizationStatus':
                if (this.optimizationStatusEl) {
                    this.optimizationStatusEl.innerHTML = `<p>${message}</p>`;
                }
                break;
        }
    }

    // Set dark mode
    setDarkMode(isDark) {
        if (isDark) {
            this.body.classList.add('dark-mode');
            if (this.darkModeToggle) this.darkModeToggle.textContent = '☀️ Light Mode';
        } else {
            this.body.classList.remove('dark-mode');
            if (this.darkModeToggle) this.darkModeToggle.textContent = '🌙 Dark Mode';
        }
    }

    // Edit class
    editClass(id) {
        if (!window.app) return;

        const classIndex = window.app.state.classes.findIndex(c => c.id === id);
        if (classIndex === -1) {
            console.error('Class not found');
            return;
        }

        const classToEdit = window.app.state.classes[classIndex];
        const newName = prompt('Edit class name:', classToEdit.name);

        if (newName !== null && newName.trim() !== '') {
            // Update the class name
            const oldName = classToEdit.name;
            classToEdit.name = newName.trim();

            // Update references in subjects' allowedClasses
            window.app.state.subjects = window.app.state.subjects.map(subject => {
                const updatedAllowedClasses = subject.allowedClasses.map(className =>
                    className === oldName ? newName.trim() : className
                );
                return {
                    ...subject,
                    allowedClasses: updatedAllowedClasses
                };
            });

            window.app.refreshUI(); // Refresh UI and dropdowns
            window.app.saveData();
        }
    }

    // Delete class helper
    deleteClass(id) {
        if (!window.app) return;

        // Find the class to be deleted
        const classIndex = window.app.state.classes.findIndex(c => c.id === id);
        if (classIndex === -1) {
            console.error('Class not found');
            return;
        }

        const deletedClass = window.app.state.classes[classIndex];

        // Remove the class from the classes array
        window.app.state.classes.splice(classIndex, 1);

        // Remove this class from all subjects' allowedClasses
        window.app.state.subjects = window.app.state.subjects.map(subject => {
            const updatedAllowedClasses = subject.allowedClasses.filter(className => className !== deletedClass.name);
            return {
                ...subject,
                allowedClasses: updatedAllowedClasses
            };
        });

        // Clean up any schedule that references this class
        if (window.app.state.currentSchedule) {
            delete window.app.state.currentSchedule[id]; // Remove the class schedule
            window.app.cleanScheduleReferences(); // Clean up any remaining references
        }

        window.app.refreshUI(); // Refresh UI and dropdowns since class was removed
        window.app.saveData();
    }

    // Edit teacher
    editTeacher(id) {
        if (!window.app) return;

        const teacherIndex = window.app.state.teachers.findIndex(t => t.id === id);
        if (teacherIndex === -1) {
            console.error('Teacher not found');
            return;
        }

        const teacherToEdit = window.app.state.teachers[teacherIndex];

        // Create a modal-like interface for editing
        const newName = prompt('Edit teacher name:', teacherToEdit.name);
        if (newName === null) return; // User cancelled

        if (newName.trim() === '') {
            alert('Teacher name cannot be empty');
            return;
        }

        // For now, use prompt for subject selection, but we'll improve this later
        const newSubjectsStr = prompt('Edit subjects (comma separated):', teacherToEdit.subjects.join(', '));
        if (newSubjectsStr === null) return; // User cancelled

        const newSubjects = newSubjectsStr.split(',').map(s => s.trim()).filter(s => s);

        // Update the subjects to reflect the change in the teacher
        const oldName = teacherToEdit.name;
        const oldSubjects = teacherToEdit.subjects;

        // Update teacher
        teacherToEdit.name = newName.trim();
        teacherToEdit.subjects = newSubjects;

        // Update subjects to remove this teacher from old subjects and add to new subjects
        window.app.state.subjects = window.app.state.subjects.map(subject => {
            // Remove the old teacher name from all subjects
            let updatedTeachers = subject.teachers.filter(teacherName => teacherName !== oldName);

            // Add this teacher to subjects that are now taught by this teacher
            if (newSubjects.includes(subject.name)) {
                updatedTeachers = [...updatedTeachers, teacherToEdit.name]; // Use new name
            }

            // Remove duplicates
            updatedTeachers = [...new Set(updatedTeachers)];

            return { ...subject, teachers: updatedTeachers };
        });

        window.app.refreshUI(); // Refresh UI and dropdowns
        window.app.saveData();
    }

    // Delete teacher helper
    deleteTeacher(id) {
        if (window.app) {
            window.app.deleteTeacher(id);
        }
    }

    // Edit subject
    editSubject(id) {
        if (!window.app) return;

        const subjectIndex = window.app.state.subjects.findIndex(s => s.id === id);
        if (subjectIndex === -1) {
            console.error('Subject not found');
            return;
        }

        const subjectToEdit = window.app.state.subjects[subjectIndex];

        // Get all teachers and classes for selection
        const allTeachers = window.app.state.teachers;
        const allClasses = window.app.state.classes;
        const currentTeachers = subjectToEdit.teachers;
        const currentClasses = subjectToEdit.allowedClasses;

        // Show a dialog to edit subject information
        const newName = prompt('Edit subject name:', subjectToEdit.name);
        if (newName === null) return; // User cancelled

        if (newName.trim() === '') {
            alert('Subject name cannot be empty');
            return;
        }

        // For teachers, we'll allow the user to enter comma-separated teachers
        const newTeachersStr = prompt('Edit teachers (comma separated):', currentTeachers.join(', '));
        if (newTeachersStr === null) return; // User cancelled

        const newTeachers = newTeachersStr.split(',').map(t => t.trim()).filter(t => t);

        // For allowed classes, we'll allow the user to enter comma-separated classes
        const newClassesStr = prompt('Edit allowed classes (comma separated, leave empty for all):', currentClasses.join(', '));
        if (newClassesStr === null) return; // User cancelled

        const newClasses = newClassesStr.split(',').map(c => c.trim()).filter(c => c);

        // Update the teachers to reflect the change in the subject
        const oldName = subjectToEdit.name;
        const oldTeachers = subjectToEdit.teachers;

        // Update subject
        subjectToEdit.name = newName.trim();
        subjectToEdit.teachers = newTeachers;
        subjectToEdit.allowedClasses = newClasses;

        // Update teachers to remove this subject from old teachers and add to new teachers
        window.app.state.teachers = window.app.state.teachers.map(teacher => {
            // Remove the old subject name from all teachers who taught this subject
            let updatedSubjects = teacher.subjects.filter(subjectName => subjectName !== oldName);

            // Add this subject to teachers who now teach this subject
            if (newTeachers.includes(teacher.name)) {
                updatedSubjects = [...updatedSubjects, subjectToEdit.name]; // Use new name
            }

            // Remove duplicates
            updatedSubjects = [...new Set(updatedSubjects)];

            return { ...teacher, subjects: updatedSubjects };
        });

        window.app.refreshUI(); // Refresh UI and dropdowns
        window.app.saveData();
    }

    // Delete subject helper
    deleteSubject(id) {
        if (window.app) {
            window.app.deleteSubject(id);
        }
    }

    // Edit room
    editRoom(id) {
        if (!window.app) return;

        const roomIndex = window.app.state.rooms.findIndex(r => r.id === id);
        if (roomIndex === -1) {
            console.error('Room not found');
            return;
        }

        const roomToEdit = window.app.state.rooms[roomIndex];

        // Get current values
        const currentName = roomToEdit.name;
        const currentCapacity = roomToEdit.capacity;
        const currentType = roomToEdit.type;
        const currentHasEquipment = roomToEdit.hasEquipment;

        // Create a simple form using prompt for each field
        const newName = prompt('Edit room name:', currentName);
        if (newName === null) return; // User cancelled

        if (newName.trim() === '') {
            alert('Room name cannot be empty');
            return;
        }

        const newCapacityStr = prompt('Edit room capacity:', currentCapacity.toString());
        if (newCapacityStr === null) return; // User cancelled

        const newCapacity = parseInt(newCapacityStr);
        if (isNaN(newCapacity) || newCapacity <= 0) {
            alert('Invalid capacity. Please enter a positive number.');
            return;
        }

        // For room type, offer options via prompt
        const validTypes = ['regular', 'laboratory', 'computer_lab', 'auditorium', 'library'];
        let newType;
        do {
            newType = prompt(`Edit room type (${validTypes.join(', ')}):`, currentType);
            if (newType === null) return; // User cancelled
            newType = newType.toLowerCase().trim();
            if (!validTypes.includes(newType)) {
                alert(`Invalid room type. Please choose from: ${validTypes.join(', ')}`);
            }
        } while (!validTypes.includes(newType));

        // For equipment, use a boolean prompt
        const equipmentInput = prompt(`Has special equipment? (true/false):`, currentHasEquipment.toString());
        if (equipmentInput === null) return; // User cancelled

        const newHasEquipment = equipmentInput.toLowerCase() === 'true';

        // Update the room
        roomToEdit.name = newName.trim();
        roomToEdit.capacity = newCapacity;
        roomToEdit.type = newType;
        roomToEdit.hasEquipment = newHasEquipment;

        window.app.refreshUI(); // Refresh UI
        window.app.saveData();
    }

    // Render best schedule from optimization
    renderBestSchedule(schedule, fitness) {
        if (!this.bestScheduleContainerEl) return;

        if (!schedule) {
            this.bestScheduleContainerEl.innerHTML = '<p>No best schedule to display</p>';
            return;
        }

        this.bestScheduleContainerEl.innerHTML = `
            <div class="best-schedule-info">
                <h4>Best Schedule (Fitness: ${fitness ? fitness.toFixed(4) : 'N/A'})</h4>
                ${this.renderClassSchedule(schedule, Object.keys(schedule)[0])}
            </div>
        `;
    }

    // Show optimization progress
    showOptimizationProgress(attempts, bestFitness, successRate) {
        const progressContainer = document.getElementById('gaProgress');
        if (!progressContainer) return;

        progressContainer.innerHTML = `
            <div class="optimization-progress">
                <p><strong>Attempts:</strong> ${attempts}</p>
                <p><strong>Best Fitness:</strong> ${bestFitness ? bestFitness.toFixed(4) : 'N/A'}</p>
                <p><strong>Success Rate:</strong> ${successRate ? (successRate * 100).toFixed(2) + '%' : 'N/A'}</p>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${Math.min(100, (attempts / window.app?.state?.scheduleConfig?.maxSolutionsToTry * 100) || 0)}%"></div>
                </div>
            </div>
        `;
    }

    // Update optimization metrics (placeholder for now)
    updateOptimizationMetrics(attempts, bestFitness, successRate) {
        // In a real implementation, this would update metrics
        // For now, we'll just log the values
        console.log(`Optimization Attempts: ${attempts}, Best: ${bestFitness}, Success Rate: ${successRate}`);
    }
}