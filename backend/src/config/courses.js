const BASE_COURSES = [
  'B.Tech', 'BCA', 'B.Sc', 'M.Tech', 'MCA',
  'BBA', 'BCom', 'MCom', 'MBA', 'BPharma', 'MPharma',
];

export const COURSES = {
  None: ['None', ...BASE_COURSES],
  CSE: [...BASE_COURSES],
  IT: [...BASE_COURSES],
  ECE: [...BASE_COURSES],
  ME: [...BASE_COURSES],
  'Artificial Intelligence': [...BASE_COURSES],
  'Machine Learning': [...BASE_COURSES],
  'Data Science': [...BASE_COURSES],
  'Computer Science': [...BASE_COURSES],
  'Information Technology': [...BASE_COURSES],
  Cybersecurity: [...BASE_COURSES],
  'Software Engineering': [...BASE_COURSES],
  'Electronics & Communication': [...BASE_COURSES],
  'Mechanical Engineering': [...BASE_COURSES],
  'Civil Engineering': [...BASE_COURSES],
};

export const BRANCHES = Object.keys(COURSES);
