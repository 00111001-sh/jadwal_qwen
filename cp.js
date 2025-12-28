// cp.js - Constraint Programming Implementation for Schedule Generation

export class ConstraintProgrammingScheduler {
    constructor() {
        this.solution = null;
        this.isSolved = false;
    }

    // Main method to solve the schedule using constraint programming
    solve(scheduleData) {
        const { classes, teachers, subjects, config } = scheduleData;
        this.config = config;

        // Initialize the schedule matrix
        const schedule = this.initializeSchedule(classes, config);

        // Apply all constraints and find a feasible solution
        const result = this.applyConstraints(schedule, classes, teachers, subjects);

        return {
            bestSchedule: result.success ? result.schedule : null,
            bestFitness: result.success ? 1.0 : 0.0,
            generations: 1, // CP solves in one go, unlike iterative GA
            success: result.success,
            message: result.message
        };
    }

    // Initialize empty schedule structure
    initializeSchedule(classes, config) {
        const schedule = {};
        const totalDays = config.daysPerWeek;
        const hoursPerDay = this.getDaySpecificHours(config, totalDays);

        for (const cls of classes) {
            schedule[cls.id] = [];
            for (let d = 0; d < totalDays; d++) {
                schedule[cls.id][d] = Array(hoursPerDay[d]).fill(null);
            }
        }

        return schedule;
    }

    // Get hours per day based on configuration
    getDaySpecificHours(config, totalDays) {
        if (config.useDaySpecificHours && config.daySpecificHours) {
            // Use day-specific hours
            const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            const hours = [];
            for (let d = 0; d < totalDays; d++) {
                hours.push(config.daySpecificHours[dayNames[d]] || config.hoursPerDay || 8);
            }
            return hours;
        } else {
            // Use default hours for all days
            return Array(totalDays).fill(config.hoursPerDay || 8);
        }
    }

    // Apply all constraints to find a valid schedule
    applyConstraints(schedule, classes, teachers, subjects) {
        try {
            // Create assignment objects that we'll try to place
            const assignments = this.createAssignments(classes, subjects);

            // Sort assignments by difficulty (most constrained first)
            assignments.sort((a, b) => this.constraintDifficulty(b) - this.constraintDifficulty(a));

            // Try to place each assignment using constraint satisfaction
            const result = this.backtrack(assignments, 0, schedule, classes, teachers, subjects);

            if (result.success) {
                return {
                    success: true,
                    schedule: result.schedule,
                    message: 'Solution found successfully! All constraints satisfied.'
                };
            } else {
                return {
                    success: false,
                    schedule: null,
                    message: 'Could not find a valid schedule with the given constraints. Consider relaxing some constraints or reducing the total hours.'
                };
            }
        } catch (error) {
            return {
                success: false,
                schedule: null,
                message: `Error during solving: ${error.message}`
            };
        }
    }

    // Create assignment objects from subjects and classes
    createAssignments(classes, subjects) {
        const assignments = [];

        for (const cls of classes) {
            for (const subject of subjects) {
                // Check if this subject is allowed for this class
                if (subject.allowedClasses.length === 0 ||
                    subject.allowedClasses.includes(cls.name)) {

                    // Calculate how many sessions needed based on total hours
                    const hoursNeeded = subject.totalHours;
                    const sessions = this.calculateSessionDistribution(hoursNeeded);

                    for (const sessionHours of sessions) {
                        // Determine if this subject needs a special room
                        let requiredRoomType = null;
                        if (subject.specialRequirements?.needsLab) {
                            requiredRoomType = 'laboratory';
                        }

                        assignments.push({
                            classId: cls.id,
                            className: cls.name,
                            subjectId: subject.id,
                            subjectName: subject.name,
                            teacherNames: subject.teachers, // Possible teachers
                            hours: sessionHours,
                            requirements: subject.specialRequirements,
                            requiredRoomType: requiredRoomType
                        });
                    }
                }
            }
        }

        return assignments;
    }

    // Calculate how to distribute hours (follow the JP split rules)
    calculateSessionDistribution(totalHours) {
        const sessions = [];

        while (totalHours > 0) {
            if (totalHours >= 8) {
                // For 8 hours: try 4+4 or 3+3+2
                if (Math.random() > 0.5) {
                    sessions.push(4, 4);
                    totalHours -= 8;
                } else {
                    sessions.push(3, 2, 3); // 3+2+3 instead of 3+2+2 which sums to 7
                    totalHours -= 8;
                }
            } else if (totalHours >= 7) {
                sessions.push(4, 3); // 4+3=7
                totalHours -= 7;
            } else if (totalHours >= 6) {
                // For 6 hours: 3+3 or 2+2+2
                if (Math.random() > 0.5) {
                    sessions.push(3, 3);
                    totalHours -= 6;
                } else {
                    sessions.push(2, 2, 2);
                    totalHours -= 6;
                }
            } else if (totalHours >= 5) {
                sessions.push(3, 2);
                totalHours -= 5;
            } else if (totalHours >= 4) {
                sessions.push(2, 2);
                totalHours -= 4;
            } else if (totalHours >= 3) {
                sessions.push(3);
                totalHours -= 3;
            } else if (totalHours >= 2) {
                sessions.push(2);
                totalHours -= 2;
            } else if (totalHours >= 1) {
                sessions.push(1);
                totalHours -= 1;
            }
        }

        return sessions;
    }

    // Estimate difficulty of an assignment (more constraints = higher difficulty)
    constraintDifficulty(assignment) {
        let difficulty = 0;

        // More required day/hour increases difficulty
        if (assignment.requirements?.requiredDay) difficulty += 10;
        if (assignment.requirements?.requiredHour) difficulty += 10;

        // More constraints increase difficulty
        if (assignment.requirements?.needsLab) difficulty += 5;
        if (assignment.requirements?.isPractical) difficulty += assignment.requirements.practicalMinHours || 4;

        // Less available teachers increase difficulty
        difficulty += 10 / Math.max(assignment.teacherNames.length, 1);

        // Practical sessions are harder to place
        if (assignment.requirements?.isPractical) difficulty += 15;

        // Longer sessions are harder to place
        difficulty += assignment.hours * 2;

        return difficulty;
    }

    // Backtracking algorithm to find valid assignments
    backtrack(assignments, index, currentSchedule, classes, teachers, subjects) {
        // Base case: all assignments have been placed
        if (index >= assignments.length) {
            return { success: true, schedule: currentSchedule };
        }

        const assignment = assignments[index];

        // Get all possible time slots for this assignment
        const timeSlots = this.getPossibleTimeSlots(assignment, currentSchedule, teachers);

        // Try each time slot
        for (const slot of timeSlots) {
            const { day, startHour, teacherName } = slot;

            // Check if this slot is valid according to all constraints
            if (this.isSlotValid(assignment, day, startHour, teacherName, currentSchedule, teachers, subjects)) {
                // Make the assignment temporarily
                const newSchedule = this.makeAssignment(currentSchedule, assignment, day, startHour, teacherName);

                // Recursively try to assign the next assignment
                const result = this.backtrack(assignments, index + 1, newSchedule, classes, teachers, subjects);

                if (result.success) {
                    return result;
                }

                // If we reach here, this assignment didn't lead to a solution
                // So we continue to try the next time slot (backtrack)
            }
        }

        // If we tried all time slots and none worked, return failure
        return { success: false, schedule: null };
    }

    // Get possible time slots for an assignment
    getPossibleTimeSlots(assignment, schedule, teachers) {
        const slots = [];
        const totalDays = schedule[assignment.classId]?.length || this.config.daysPerWeek;
        const hoursPerDay = this.getDaySpecificHours(this.config, totalDays);

        // If there are specific day/hour requirements
        if (assignment.requirements?.requiredDay) {
            const dayIndex = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
                .indexOf(assignment.requirements.requiredDay.toLowerCase());

            if (dayIndex !== -1 && dayIndex < totalDays) {
                const day = dayIndex;
                const availableHours = hoursPerDay[day];

                if (assignment.requirements?.requiredHour) {
                    // Specific hour required (convert from 1-based to 0-based)
                    const hour = assignment.requirements.requiredHour - 1;
                    if (hour >= 0 && hour < availableHours && hour + assignment.hours <= availableHours) {
                        // Check each available teacher
                        for (const teacherName of assignment.teacherNames) {
                            slots.push({ day, startHour: hour, teacherName });
                        }
                    }
                } else {
                    // Any valid consecutive hours on the required day
                    for (let startHour = 0; startHour <= availableHours - assignment.hours; startHour++) {
                        for (const teacherName of assignment.teacherNames) {
                            slots.push({ day, startHour, teacherName });
                        }
                    }
                }
            }
        } else {
            // All days are possible if there's no specific requirement
            for (let day = 0; day < totalDays; day++) {
                const availableHours = hoursPerDay[day];

                for (let startHour = 0; startHour <= availableHours - assignment.hours; startHour++) {
                    for (const teacherName of assignment.teacherNames) {
                        // Also check if teacher is available on this day
                        const teacher = teachers.find(t => t.name === teacherName);
                        if (teacher && this.isTeacherAvailableOnDay(teacher, day)) {
                            slots.push({ day, startHour, teacherName });
                        }
                    }
                }
            }
        }

        // Shuffle the slots to get more diverse solutions
        this.shuffleArray(slots);

        return slots;
    }

    // Check if teacher is available on a specific day
    isTeacherAvailableOnDay(teacher, dayIndex) {
        const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const dayName = dayNames[dayIndex];

        if (teacher.preferences?.notDays && teacher.preferences.notDays.includes(dayName)) {
            return false; // Teacher is not available on this day
        }

        return true;
    }

    // Check if a slot is valid according to all constraints
    isSlotValid(assignment, day, startHour, teacherName, schedule, teachers, subjects) {
        const classId = assignment.classId;

        // Get the teacher object
        const teacher = teachers.find(t => t.name === teacherName);
        if (!teacher) return false; // Teacher doesn't exist

        // Check if assignment hours fit in the available slots
        if (startHour + assignment.hours > schedule[classId][day].length) {
            return false; // Does not fit in the day
        }

        // Check if the teacher is available at this time (for conflicts)
        for (let h = 0; h < assignment.hours; h++) {
            const hour = startHour + h;

            // Check for teacher conflicts across all classes
            for (const otherClassId in schedule) {
                if (otherClassId !== classId) {
                    const otherSlot = schedule[otherClassId][day][hour];
                    if (otherSlot && otherSlot.teacherName === teacherName) {
                        return false; // Teacher is already teaching another class at this time
                    }
                }
            }

            // Check for class conflicts (same class can't have 2 different subjects at same time)
            if (schedule[classId][day][hour] !== null) {
                return false; // Class already has a session at this time
            }
        }

        // Check for room availability if needed
        if (assignment.requiredRoomType) {
            // Find available rooms of the required type
            const availableRooms = (window.app?.state?.rooms || []).filter(
                room => room.type === assignment.requiredRoomType
            );

            if (availableRooms.length === 0) {
                return false; // No rooms of required type available
            }

            // Check if any room of the required type is available at this time
            let roomAvailable = false;
            for (const room of availableRooms) {
                let isRoomFree = true;
                for (let h = 0; h < assignment.hours; h++) {
                    const hour = startHour + h;

                    // Check all classes to see if this room is already booked
                    for (const otherClassId in schedule) {
                        const otherSlot = schedule[otherClassId][day][hour];
                        if (otherSlot && otherSlot.roomId === room.id) {
                            isRoomFree = false;
                            break;
                        }
                    }

                    if (!isRoomFree) break; // Exit early if room is not free for any hour
                }

                if (isRoomFree) {
                    roomAvailable = true;
                    break;
                }
            }

            if (!roomAvailable) {
                return false; // No rooms of required type available at this time
            }
        }

        // Check teacher preferences
        if (teacher.preferences) {
            // Check if this time conflicts with teacher preferences
            if (teacher.preferences.notMorning && startHour < 2) {
                // Check if this is a morning hour
                return false; // Morning preference
            }

            if (teacher.preferences.notLast &&
                startHour + assignment.hours === schedule[classId][day].length) {
                // Check if this session ends in the last hour
                return false; // Last hour preference
            }

            const dayNames = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
            if (teacher.preferences.notDays &&
                teacher.preferences.notDays.includes(dayNames[day])) {
                return false; // Day preference
            }

            // Check detailed availability if enabled
            if (teacher.preferences.useDetailedAvailability && teacher.preferences.detailedAvailability) {
                const dayName = dayNames[day];
                const availableHours = teacher.preferences.detailedAvailability[dayName] || [];

                // Check if all required hours are available in detailed availability
                for (let h = 0; h < assignment.hours; h++) {
                    const hour = startHour + h + 1; // Hours are 1-indexed in the UI
                    if (!availableHours.includes(hour)) {
                        return false; // Teacher is not available at this specific hour
                    }
                }
            }
        }

        // Check practical session requirements
        if (assignment.requirements?.isPractical) {
            if (assignment.hours < assignment.requirements.practicalMinHours ||
                assignment.hours > assignment.requirements.practicalMaxHours) {
                return false;
            }

            // Practical sessions should be continuous
            // (already checked by making sure we place consecutive hours)
        }

        // Check if the subject has specific requirements
        if (assignment.requirements?.needsLab) {
            // In a real implementation, you would check room availability here
            // For now, we'll assume it's always available
        }

        // If we get here, all constraints are satisfied
        return true; // All checks passed
    }

    // Make an assignment to the schedule
    makeAssignment(schedule, assignment, day, startHour, teacherName) {
        // Deep clone the schedule to avoid modifying the original during backtracking
        const newSchedule = JSON.parse(JSON.stringify(schedule));

        // Try to find an appropriate room if required
        let roomId = null;
        let roomName = null;

        if (assignment.requiredRoomType) {
            // Find an available room of the required type
            const availableRooms = (window.app?.state?.rooms || []).filter(
                room => room.type === assignment.requiredRoomType
            );

            for (const room of availableRooms) {
                let isRoomFree = true;
                for (let h = 0; h < assignment.hours; h++) {
                    const hour = startHour + h;

                    // Check all classes to see if this room is already booked
                    for (const otherClassId in newSchedule) {
                        const otherSlot = newSchedule[otherClassId][day][hour];
                        if (otherSlot && otherSlot.roomId === room.id) {
                            isRoomFree = false;
                            break;
                        }
                    }

                    if (!isRoomFree) break; // Exit early if room is not free for any hour
                }

                if (isRoomFree) {
                    roomId = room.id;
                    roomName = room.name;
                    break; // Found an available room
                }
            }
        }

        // Make the assignment
        for (let h = 0; h < assignment.hours; h++) {
            newSchedule[assignment.classId][day][startHour + h] = {
                subjectId: assignment.subjectId,
                subjectName: assignment.subjectName,
                teacherName: teacherName,
                teacherId: this.getTeacherId(assignment.teacherNames, teacherName), // Get teacher ID from name
                hours: assignment.hours,
                roomId: roomId,
                roomName: roomName
            };
        }

        return newSchedule;
    }

    // Get teacher ID from name
    getTeacherId(possibleTeacherNames, teacherName) {
        // This would typically map teacher names to IDs
        // For now, return a hash of the name
        return teacherName.hashCode ? teacherName.hashCode() : teacherName.split('').reduce((a,b)=>{a=((a<<5)-a)+b.charCodeAt(0);return a&a},0);
    }

    // Utility function to shuffle an array
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

// Add hash function to String prototype to get consistent IDs
if (!String.prototype.hashCode) {
    String.prototype.hashCode = function() {
        var hash = 0, i, chr;
        if (this.length === 0) return hash;
        for (i = 0; i < this.length; i++) {
            chr = this.charCodeAt(i);
            hash = ((hash << 5) - hash) + chr;
            hash |= 0; // Convert to 32bit integer
        }
        return hash;
    };
}