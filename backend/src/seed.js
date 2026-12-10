import 'dotenv/config';
import mongoose from 'mongoose';
import Student from './models/Student.js';

const starterStudents = [
  { roll: 'CS2401', name: 'Aarav Mehta', branch: 'Data Science', course: 'B.Tech', team: 'Code Crafters', role: 'Leader', individual: 26, teamMarks: 9, attendance: 94, progress: 82 },
  { roll: 'CS2402', name: 'Ananya Sharma', branch: 'Data Science', course: 'B.Tech', team: 'Code Crafters', role: 'Member', individual: 28, teamMarks: 8, attendance: 97, progress: 91 },
  { roll: 'CS2403', name: 'Kabir Khan', branch: 'Artificial Intelligence', course: 'BCA', team: 'Pixel Pioneers', role: 'Leader', individual: 24, teamMarks: 10, attendance: 89, progress: 76 },
  { roll: 'CS2404', name: 'Diya Patel', branch: 'Artificial Intelligence', course: 'BCA', team: 'Pixel Pioneers', role: 'Member', individual: 27, teamMarks: 9, attendance: 96, progress: 88 },
  { roll: 'IT2401', name: 'Reyansh Iyer', branch: 'Machine Learning', course: 'M.Tech', team: 'Cloud Nine', role: 'Leader', individual: 22, teamMarks: 8, attendance: 84, progress: 67 },
  { roll: 'IT2402', name: 'Sana Ali', branch: 'Machine Learning', course: 'M.Tech', team: 'Cloud Nine', role: 'Member', individual: 25, teamMarks: 9, attendance: 91, progress: 79 },
  { roll: 'EC2401', name: 'Vivaan Rao', branch: 'Computer Science', course: 'B.Sc', team: 'Circuit Breakers', role: 'Leader', individual: 29, teamMarks: 10, attendance: 98, progress: 94 },
  { roll: 'EC2402', name: 'Myra Nair', branch: 'Computer Science', course: 'B.Sc', team: 'Circuit Breakers', role: 'Member', individual: 23, teamMarks: 8, attendance: 87, progress: 72 },
];

try {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing. Configure backend/.env first.');
  await mongoose.connect(process.env.MONGODB_URI);
  const existingCount = await Student.countDocuments();
  if (existingCount > 0) {
    console.log(`Seed skipped: ${existingCount} student record(s) already exist.`);
  } else {
    await Student.insertMany(starterStudents);
    console.log(`Added ${starterStudents.length} sample students.`);
  }
} catch (error) {
  console.error('Could not seed sample students:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
