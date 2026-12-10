import { Router } from 'express';
import mongoose from 'mongoose';
import Student from '../models/Student.js';

const router = Router();

router.get('/', async (_request, response) => {
  const isAdmin = (_request.user.role || 'teacher') === 'admin';
  const filter = isAdmin ? {} : { createdBy: _request.user._id };
  const students = await Student.find(filter).sort({ name: 1 });
  response.json({ students });
});

router.post('/', async (request, response) => {
  const student = await Student.create({ ...request.body, createdBy: request.user._id });
  response.status(201).json({ student });
});

router.put('/:id', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ error: 'Invalid student record ID.' });
  }

  const filter = request.user.role === 'admin'
    ? { _id: request.params.id }
    : { _id: request.params.id, createdBy: request.user._id };
  const student = await Student.findOne(filter);
  if (!student) return response.status(404).json({ error: 'Student record not found.' });

  const { createdBy, ...safeValues } = request.body;
  student.set(safeValues);
  await student.save();
  return response.json({ student });
});

router.delete('/:id', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ error: 'Invalid student record ID.' });
  }
  const filter = request.user.role === 'admin'
    ? { _id: request.params.id }
    : { _id: request.params.id, createdBy: request.user._id };
  const student = await Student.findOneAndDelete(filter);
  if (!student) return response.status(404).json({ error: 'Student record not found.' });
  return response.status(204).end();
});

export default router;
