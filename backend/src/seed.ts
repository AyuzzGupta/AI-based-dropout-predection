import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { envConfig } from './config/envConfig.ts';
import { User } from './models/User.ts';
import { Admin } from './models/Admin.ts';
import { Teacher } from './models/Teacher.ts';
import { Student } from './models/Student.ts';
import { Class } from './models/Class.ts';
import { Attendance } from './models/Attendance.ts';
import { Grade } from './models/Grades.ts';
import { Prediction } from './models/Prediction.ts';

// Setup connection
const connectDB = async () => {
  try {
    await mongoose.connect(envConfig.MONGO_URI);
    console.log('MongoDB Connected for Seeding...');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const commonNames = [
  // Class 1
  'Aarav Patel', 'Priya Sharma', 'Rahul Nair', 'Ananya Rao', 'Rohan Gupta', 
  'Amit Singh', 'Neha Joshi', 'Vikram Verma', 'Sunil Kumar', 'Divya Pillai',
  // Class 2
  'Karan Malhotra', 'Ishita Dey', 'Aditya Sen', 'Sanjana Roy', 'Arjun Kapoor',
  'Meera Nair', 'Vijay Iyer', 'Kavita Reddy', 'Suresh Prasad', 'Pooja Bhat',
  // Class 3
  'Rajesh Mishra', 'Deepika Rao', 'Abhishek Das', 'Sneha Paul', 'Sanjay Dutt',
  'Anjali Desai', 'Manish Pandey', 'Ritu Sethi', 'Harish Chandra', 'Geeta Rani'
];

const seedData = async () => {
  try {
    await connectDB();

    console.log('Cleaning existing collections...');
    await User.deleteMany({});
    await Admin.deleteMany({});
    await Teacher.deleteMany({});
    await Student.deleteMany({});
    await Class.deleteMany({});
    await Attendance.deleteMany({});
    await Grade.deleteMany({});
    await Prediction.deleteMany({});

    console.log('Seeding admin profile & credentials...');
    const adminProfile = await Admin.create({
      name: 'System Administrator',
      email: 'admin@school.com',
      phone: '9876543210',
    });

    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('admin123', salt);

    await User.create({
      email: 'admin@school.com',
      passwordHash: adminPasswordHash,
      role: 'admin',
      referenceId: adminProfile._id,
      roleModel: 'Admin',
    });

    console.log('Seeding teacher profiles...');
    const teacherPasswordHash = await bcrypt.hash('password123', salt);

    const teacherData = [
      { name: 'Mr. Sharma', email: 'sharma@example.com', employeeId: 'T101', department: 'Mathematics' },
      { name: 'Mrs. Iyer', email: 'iyer@example.com', employeeId: 'T102', department: 'Science' },
      { name: 'Mr. Verma', email: 'verma@example.com', employeeId: 'T103', department: 'Humanities' },
    ];

    const teachers = [];
    for (const t of teacherData) {
      const teacher = await Teacher.create({ ...t, classes: [] });
      teachers.push(teacher);

      await User.create({
        email: t.email,
        passwordHash: teacherPasswordHash,
        role: 'teacher',
        referenceId: teacher._id,
        roleModel: 'Teacher',
      });
    }

    console.log('Seeding classes...');
    const classData = [
      { name: 'Class 10A', gradeLevel: '10', academicYear: '2026', classTeacher: teachers[0]._id },
      { name: 'Class 11B', gradeLevel: '11', academicYear: '2026', classTeacher: teachers[1]._id },
      { name: 'Class 12C', gradeLevel: '12', academicYear: '2026', classTeacher: teachers[2]._id },
    ];

    const classes = [];
    for (const c of classData) {
      const cls = await Class.create({ ...c, students: [] });
      classes.push(cls);

      // Link class back to Teacher
      await Teacher.findByIdAndUpdate(c.classTeacher, { $push: { classes: cls._id } });
    }

    console.log('Seeding students...');
    const studentPasswordHash = await bcrypt.hash('password123', salt);
    const subjects = ['Mathematics', 'Science', 'English', 'History', 'Computer Science'];
    const terms = ['Quarterly', 'Half-Yearly', 'Finals'];

    const students = [];
    const dateToday = new Date();

    for (let i = 0; i < commonNames.length; i++) {
      const name = commonNames[i];
      const email = `${name.toLowerCase().replace(' ', '.')}@student.com`;
      const studentId = `S${101 + i}`;
      
      // Distribute students evenly into the 3 classes
      const classIndex = i % 3;
      const classId = classes[classIndex]._id;

      // Assign student risk parameters (realistic distribution)
      let attendanceRate = 90;
      let avgScore = 80;
      let attempts = 1;
      let feesDueDays = 0;
      let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';

      if (i === 3 || i === 8 || i === 12 || i === 23) {
        // High Risk profile
        attendanceRate = Math.floor(Math.random() * 16) + 50; // 50-65%
        avgScore = Math.floor(Math.random() * 16) + 35; // 35-50
        attempts = Math.floor(Math.random() * 3) + 2; // 2-4
        feesDueDays = Math.floor(Math.random() * 45) + 30; // 30-75 days
        riskLevel = 'High';
      } else if (i === 5 || i === 11 || i === 18 || i === 27 || i === 29) {
        // Medium Risk profile
        attendanceRate = Math.floor(Math.random() * 11) + 70; // 70-80%
        avgScore = Math.floor(Math.random() * 16) + 55; // 55-70
        attempts = Math.floor(Math.random() * 2) + 1; // 1-2
        feesDueDays = Math.floor(Math.random() * 20) + 5; // 5-25 days
        riskLevel = 'Medium';
      } else {
        // Low Risk profile
        attendanceRate = Math.floor(Math.random() * 13) + 88; // 88-100%
        avgScore = Math.floor(Math.random() * 21) + 75; // 75-95
        attempts = 1;
        feesDueDays = 0;
        riskLevel = 'Low';
      }

      const student = await Student.create({
        name,
        email,
        studentId,
        parentContact: `98765${Math.floor(10000 + Math.random() * 90000)}`,
        classId,
        attendanceRate,
        avgScore,
        attempts,
        feesDueDays,
        riskLevel,
        counselStatus: i % 4 === 0 ? 'Done' : 'Pending',
      });

      students.push(student);

      // Link student back to class
      await Class.findByIdAndUpdate(classId, { $push: { students: student._id } });

      // Create matching credentials for each student
      await User.create({
        email,
        passwordHash: studentPasswordHash,
        role: 'student',
        referenceId: student._id,
        roleModel: 'Student',
      });

      // 1. Generate 30 days of daily attendance history
      const attendanceRecords = [];
      for (let day = 1; day <= 30; day++) {
        const attendanceDate = new Date();
        attendanceDate.setDate(dateToday.getDate() - day);
        attendanceDate.setUTCHours(0, 0, 0, 0);

        // Calculate daily status based on target attendance rate
        let status: 'Present' | 'Absent' | 'Late' = 'Present';
        const rand = Math.random() * 100;
        
        if (rand > attendanceRate) {
          status = Math.random() > 0.3 ? 'Absent' : 'Late';
        }

        attendanceRecords.push({
          studentId: student._id,
          classId,
          date: attendanceDate,
          status,
          recordedBy: teachers[classIndex]._id,
        });
      }
      await Attendance.insertMany(attendanceRecords);

      // 2. Generate grade logs for 5 subjects
      const gradeRecords = [];
      for (const subject of subjects) {
        // Core score generated around the student's avgScore
        let score = Math.round(avgScore + (Math.random() * 16 - 8));
        score = Math.max(0, Math.min(score, 100)); // clamp between 0-100

        gradeRecords.push({
          studentId: student._id,
          classId,
          subject,
          assessmentName: 'Midterm Test',
          score,
          maxScore: 100,
          date: new Date(new Date().setDate(dateToday.getDate() - 15)),
          term: terms[1],
        });
      }
      await Grade.insertMany(gradeRecords);

      // 3. Seed initial predictions
      let dropoutChance = 10;
      if (riskLevel === 'High') {
        dropoutChance = Math.floor(Math.random() * 26) + 68; // 68-93%
      } else if (riskLevel === 'Medium') {
        dropoutChance = Math.floor(Math.random() * 26) + 38; // 38-63%
      } else {
        dropoutChance = Math.floor(Math.random() * 25) + 5; // 5-29%
      }

      await Prediction.create({
        studentId: student._id,
        chance: dropoutChance,
        riskLevel,
        predictionDate: new Date(),
        metrics: {
          attendanceRate,
          avgScore,
          feesDueDays,
        },
      });
    }

    console.log(`Seeding complete! Successfully created:`);
    console.log(`- 1 Admin`);
    console.log(`- 3 Teachers`);
    console.log(`- 3 Classes`);
    console.log(`- 30 Students`);
    console.log(`- 900 Attendance logs`);
    console.log(`- 150 Grade records`);
    console.log(`- 30 Dropout predictions`);

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
