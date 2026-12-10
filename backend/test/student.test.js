import assert from 'node:assert/strict';
import test from 'node:test';
import Student from '../src/models/Student.js';

const validStudent = {
  roll: 'CS2409',
  name: 'Aanya Sharma',
  branch: 'Data Science',
  course: 'B.Tech',
  individual: 24,
  teamMarks: 8,
};

test('accepts a student with a branch-matching course and valid internal marks', () => {
  const error = new Student(validStudent).validateSync();
  assert.equal(error, undefined);
});

test('rejects marks outside their individual and team assessment limits', () => {
  const student = new Student({ ...validStudent, individual: 31, teamMarks: 11 });
  const error = student.validateSync();

  assert.ok(error.errors.individual);
  assert.ok(error.errors.teamMarks);
});

test('rejects a course that does not belong to the selected branch', () => {
  const student = new Student({ ...validStudent, course: 'Data Structures' });
  const error = student.validateSync();

  assert.ok(error.errors.course);
});

test('accepts supported study programs across AI-focused branches', () => {
  for (const [branch, course] of [['Artificial Intelligence', 'BCA'], ['Machine Learning', 'M.Tech'], ['Data Science', 'MCA']]) {
    assert.equal(new Student({ ...validStudent, branch, course }).validateSync(), undefined);
  }
});

test('rejects a branch outside the supported branch list', () => {
  const student = new Student({ ...validStudent, branch: 'Unlisted branch' });
  const error = student.validateSync();

  assert.ok(error.errors.branch);
});

test('rejects fractional internal marks', () => {
  const student = new Student({ ...validStudent, individual: 21.5 });
  const error = student.validateSync();

  assert.ok(error.errors.individual);
});
