# SMK Schedule Generator

A modern, web-based application for generating school schedules using advanced Constraint Programming techniques. This application is designed specifically for SMK (Vocational High School) institutions but can be adapted for other educational institutions.

## 🚀 Features

### Core Functionality
- **Constraint Programming Engine**: Uses sophisticated constraint satisfaction algorithms to generate conflict-free schedules
- **Auto-schedule Generation**: Automatically creates optimal schedules based on constraints and requirements
- **Interactive Schedule Editor**: Click-and-edit interface for manual adjustments
- **Schedule Visualization**: Clean, printable schedule tables for classes, teachers, and rooms

### Data Management
- **Multi-entity Management**: Comprehensive forms for managing classes, teachers, subjects, and preferences
- **Bi-directional Relationships**: Automatic linking between teachers and subjects
- **Real-time Validation**: Immediate feedback on data integrity and conflicts
- **Auto-save**: All data is automatically saved to browser storage

### Configuration Options
- **Flexible Day/Time Setup**: Configure different hours per day (5-6 days, customizable hours per day)
- **Day-specific Hours**: Set different numbers of periods for different days
- **Custom Time Ranges**: Define exact start/end times for each period
- **Break Time Configuration**: Specify break periods and restrictions

### User Experience
- **Modern UI/UX**: Clean, responsive interface with dark/light mode
- **Intuitive Navigation**: Tab-based organization with clear sections
- **Real-time Updates**: Instant feedback on all operations
- **Export Capabilities**: Export to CSV, JSON, and PNG formats
- **Import Support**: Bulk data entry via CSV import

## 📋 System Requirements

- Modern browser (Chrome, Firefox, Edge, Safari latest versions)
- JavaScript enabled
- LocalStorage support
- No server or database required
- Works offline (PWA capabilities)

## 🔧 Technical Architecture

### Frontend
- **HTML5**: Semantic markup and structure
- **CSS3**: Modern styling with Flexbox/Grid and CSS variables
- **JavaScript ES6+**: Modular architecture with async/await
- **Constraint Programming**: Custom CP solver implementation

### File Structure
```
├── index.html          # Main application structure
├── styles.css         # Modern responsive styling
├── app.js             # Main application logic
├── cp.js              # Constraint Programming engine
├── storage.js         # Data management and persistence
├── ui.js              # UI rendering and interaction
├── manifest.json      # PWA configuration
├── sw.js              # Service worker for offline support
└── README.md          # Documentation
```

### Core Components

#### 1. Constraint Programming Engine (`cp.js`)
- **Constraint Satisfaction Problem solver**: Finds optimal schedules that satisfy all constraints
- **Backtracking Algorithm**: Systematic exploration of possible assignments
- **Constraint Propagation**: Reduces search space by eliminating impossible assignments
- **Smart Ordering Heuristics**: Places most constrained assignments first

#### 2. Data Management (`storage.js`)
- **Local Storage Integration**: Persistent data across sessions
- **Data Validation**: Ensures integrity of all entities
- **Import/Export**: JSON and CSV format support
- **Backup/Restore**: Full data backup functionality

#### 3. UI Controller (`ui.js`)
- **Dynamic Rendering**: Interactive schedule tables and forms
- **Real-time Validation**: Immediate feedback on user actions
- **Event Handling**: Comprehensive user interaction management
- **Visual Feedback**: Status indicators and progress tracking

## 🛠️ Implementation Details

### Constraint Programming Approach

The application uses Constraint Programming (CP) instead of traditional Genetic Algorithms for more accurate and efficient schedule generation:

#### Variables and Domains
- **Variables**: `(Class, Subject, Teacher)` triplets to be assigned
- **Domains**: Available time slots `(Day, StartHour, EndHour)`
- **Constraints**: Hard rules that must be satisfied

#### Constraint Types
1. **Temporal Constraints**:
   - No teacher double-booking
   - No class double-booking
   - No room double-booking
   - Session continuity requirements

2. **Preference Constraints**:
   - Teacher availability preferences
   - Subject timing requirements
   - Room availability constraints

3. **Resource Constraints**:
   - Room capacity limits
   - Equipment requirements
   - Teacher workload balancing

#### Solving Process
1. **Problem Modeling**: Convert schedule requirements into CP model
2. **Variable Ordering**: Prioritize most constrained assignments
3. **Domain Filtering**: Eliminate impossible assignments early
4. **Backtracking Search**: Systematic exploration with constraint propagation
5. **Solution Validation**: Verify all constraints are satisfied

### Data Flow

```
User Input → Form Validation → Data Storage → Constraint Modeling → Schedule Generation → UI Display
```

### Security & Privacy
- **Client-side Only**: No data leaves the user's device
- **Local Storage**: Data encrypted in browser's secure storage
- **No Tracking**: No analytics or data collection
- **Privacy First**: Complete user data ownership

## 📖 User Guide

### Getting Started
1. Open `index.html` in your web browser
2. Navigate through tabs to configure data
3. Use the "Config" tab to set up schedule parameters
4. Generate schedule using "Schedule Optimization" tab
5. Export or print as needed

### Managing Entities

#### Adding Classes
1. Go to "Classes" tab
2. Fill in class name
3. Click "Add Class"
4. Use edit/delete buttons to modify existing entries

#### Adding Teachers
1. Go to "Teachers" tab
2. Enter teacher name and subjects
3. Set preference constraints
4. Use dropdowns to select subjects instead of manual entry

#### Adding Subjects
1. Go to "Subjects" tab
2. Enter subject name, teachers, and hours
3. Set allowed classes and special requirements
4. Use dropdowns to select teachers and classes

### Schedule Configuration

#### Basic Settings
- **Days per Week**: Choose 5 or 6 days
- **Default Hours**: Standard number of hours per day
- **Day-specific Hours**: Customize hours for each day

#### Advanced Settings
- **Custom Time Ranges**: Define exact start/end times for periods
- **Break Configuration**: Specify break periods
- **Optimization Parameters**: Adjust solution quality and computation time

### Generating Schedules

1. Ensure all data is entered and validated
2. Go to "Schedule Optimization" tab
3. Click "Start Optimization"
4. Wait for completion (will show progress)
5. Use "Schedule" tab to view and export results

### Exporting Data

#### CSV Export
- Export schedule by class, teacher, or room
- All data maintains proper formatting
- Compatible with spreadsheet applications

#### JSON Export
- Complete backup of all application data
- Can be restored on any device
- Preserves all relationships and settings

## 💡 Advanced Features

### Schedule Optimization Strategies
- **First Valid Solution**: Quick result for tight constraints
- **Best Fit Approach**: Optimizes for preference satisfaction
- **Balanced Optimization**: Compromise between speed and quality

### Real-time Validation
- **Data Integrity**: Cross-reference validation between all entities
- **Constraint Checking**: Immediate feedback on violations
- **Conflict Resolution**: Suggest remedies for common issues

### Performance Optimization
- **Efficient Algorithms**: Optimized constraint propagation
- **Memory Management**: Efficient data structures
- **Responsive UI**: Non-blocking operations for smooth experience

## ⚙️ Configuration Options

### Schedule Parameters
- `maxSolutionsToTry`: Maximum attempts before timeout (default: 1000)
- `timeoutSeconds`: Computation timeout (default: 60 seconds)
- `optimizationStrategy`: Solution approach preference
- `solutionQuality`: Trade-off between speed and quality

### UI Parameters
- **Dark/Light Mode**: User preference for visual theme
- **Responsive Design**: Adapts to all screen sizes
- **Keyboard Navigation**: Full accessibility support

## 🔧 Troubleshooting

### Common Issues
1. **No Schedule Generated**: Check for over-constraining (too many hard requirements)
2. **Slow Performance**: Reduce optimization parameters or simplify constraints
3. **Data Corruption**: Use backup/restore functionality
4. **Browser Compatibility**: Ensure latest browser version is used

### Performance Tips
- Start with minimal constraints, add gradually
- Use realistic time requirements
- Ensure sufficient teacher availability
- Balance hard constraints with preferences

## 🤝 Contributing

### Development Guidelines
- Follow ES6+ standards
- Maintain modular architecture
- Include comprehensive error handling
- Document all public APIs

### Code Structure
- **Separation of Concerns**: UI, Logic, and Data layers
- **Modular Design**: Each component has single responsibility
- **Error Handling**: Comprehensive try-catch blocks
- **Performance**: Efficient algorithms and data structures

## 📄 License

This project is open source and available under the MIT License.

## 📞 Support

For support, please contact the development team through the provided channels.