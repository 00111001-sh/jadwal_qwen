# CSV Import Format Documentation

The SMK Schedule Generator supports importing data via CSV files. You can import classes, teachers, and subjects using specific formats.

## 1. Classes CSV Format

File can be named anything but should have `.csv` extension.
Headers: `name`

Example:
```
name
"X IPA1"
"X IPA2"
"XI GPT"
"XII TKJ"
```

## 2. Teachers CSV Format

Headers (in any order): `name`, `subjects`, `notMorning`, `notLast`, `notDays`, `maxConsecutive`, `breakHours`

Example:
```
name,subjects,notMorning,notLast,notDays,maxConsecutive,breakHours
"Dr. Ahmad Santoso","Mathematics,Physics",false,true,"friday",4,1
"Dr. Siti Nurhaliza","Indonesian,Sociology",true,false,"",3,1
"Prof. Bambang Kurniawan","Biology,Chemistry",false,false,"monday",4,2
```

Field descriptions:
- `name`: Teacher's full name
- `subjects`: Comma-separated list of subjects the teacher can teach
- `notMorning`: "true" or "false" - teacher doesn't want to teach in the first 2 hours
- `notLast`: "true" or "false" - teacher doesn't want to teach in the last hour of the day
- `notDays`: Comma-separated list of days teacher is not available (monday, tuesday, etc.)
- `maxConsecutive`: Maximum number of consecutive hours teacher wants to teach
- `breakHours`: Minimum break hours required between teaching blocks

## 3. Subjects CSV Format

Headers (in any order): `name`, `teachers`, `totalHours`, `allowedClasses`, `requiredDay`, `requiredHour`, `needsLab`, `isPractical`, `practicalMinHours`, `practicalMaxHours`

Example:
```
name,teachers,totalHours,allowedClasses,requiredDay,requiredHour,needsLab,isPractical,practicalMinHours,practicalMaxHours
"Mathematics","Dr. Ahmad Santoso",6,"X IPA1,X IPA2,XI GPT",,,false,false,,
"Physics","Dr. Ahmad Santoso",4,"X IPA1,X IPA2,XI GPT",,,"true","true",4,4
"Indonesian","Dr. Siti Nurhaliza",4,,"friday",1,false,false,,
```

Field descriptions:
- `name`: Subject name
- `teachers`: Comma-separated list of teacher names who can teach this subject
- `totalHours`: Total number of hours per week for this subject
- `allowedClasses`: Comma-separated list of classes that can have this subject; leave empty for all classes
- `requiredDay`: Day when this subject must be taught (monday, tuesday, etc.); leave empty if not required
- `requiredHour`: Specific hour when this subject must be taught; leave empty if not required
- `needsLab`: "true" or "false" - whether subject requires a special room/lab
- `isPractical`: "true" or "false" - whether subject is a practical session that needs consecutive hours
- `practicalMinHours`: Minimum hours for practical session (if isPractical is true)
- `practicalMaxHours`: Maximum hours for practical session (if isPractical is true)

## Important Notes

1. **Text Values with Commas**: Wrap text values containing commas in double quotes
2. **Case Sensitivity**: Class names, teacher names, and subject names are case-sensitive
3. **Validation**: Imported data is validated against existing data. For example, when importing teachers, the subjects they're assigned to must already exist
4. **Multiple Values**: For fields like "subjects", "teachers", "allowedClasses", and "notDays", use comma-separated values
5. **Boolean Values**: Use "true" or "false" for boolean fields
6. **Empty Values**: Leave fields empty (no value, not "null") if not applicable

## Import Process

1. Go to the configuration tab
2. Click the "Import Data" button
3. Select your CSV file
4. The system will detect the CSV format and import the appropriate data
5. You'll receive a confirmation message upon successful import

The imported data will be merged with existing data. If you need to completely replace your data, you should clear all existing data first or use the backup/restore functionality.