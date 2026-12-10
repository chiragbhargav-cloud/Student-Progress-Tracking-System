import mongoose from 'mongoose';
import { BRANCHES, COURSES } from '../config/courses.js';

const integerRange = (min, max) => ({
  validator: Number.isInteger,
  message: `Value must be a whole number between ${min} and ${max}.`,
});

const studentSchema = new mongoose.Schema({
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  roll: {
    type: String,
    required: [true, 'Roll number is required.'],
    trim: true,
    uppercase: true,
    minlength: 1,
    maxlength: 30,
    unique: true,
  },
  name: {
    type: String,
    required: [true, 'Student name is required.'],
    trim: true,
    minlength: 1,
    maxlength: 80,
  },
  branch: {
    type: String,
    required: [true, 'Branch is required.'],
    enum: BRANCHES,
  },
  course: {
    type: String,
    required: [true, 'Course is required.'],
    validate: {
      validator(course) {
        return Boolean(COURSES[this.branch]?.includes(course));
      },
      message: 'Course does not belong to the selected branch.',
    },
  },
  team: { type: String, trim: true, maxlength: 50, default: '' },
  role: { type: String, enum: ['Member', 'Leader'], default: 'Member' },
  individual: {
    type: Number,
    required: true,
    min: [0, 'Individual marks cannot be below 0.'],
    max: [30, 'Individual marks cannot exceed 30.'],
    validate: integerRange(0, 30),
  },
  teamMarks: {
    type: Number,
    required: true,
    min: [0, 'Team marks cannot be below 0.'],
    max: [10, 'Team marks cannot exceed 10.'],
    validate: integerRange(0, 10),
  },
  attendance: { type: Number, min: 0, max: 100, default: 100 },
  progress: { type: Number, min: 0, max: 100, default: 0 },
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform(_document, result) {
      result.id = result._id.toString();
      delete result._id;
      delete result.__v;
      return result;
    },
  },
});

export default mongoose.model('Student', studentSchema);
