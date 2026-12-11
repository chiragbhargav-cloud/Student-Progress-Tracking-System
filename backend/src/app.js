import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import studentsRouter from './routes/students.js';
import authRouter, { requireAuth } from './routes/auth.js';

const app = express();
const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = new Set([
  ...configuredOrigins,
  'https://chiragbhargav-cloud.github.io',
  'https://student-progress-tracking-system-lui.vercel.app',
  'https://student-progress-tracking-system-th.vercel.app',
  'https://student-progress-tracking-system-tau.vercel.app',
]);

app.disable('x-powered-by');
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error(`Origin ${origin} is not allowed by CORS.`));
  },
}));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_request, response) => {
  const databaseConnected = mongoose.connection.readyState === 1;
  response.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? 'ok' : 'database unavailable',
    database: databaseConnected ? 'connected' : 'disconnected',
  });
});
app.use('/api/auth', authRouter);
app.use('/api/students', requireAuth, studentsRouter);

app.use((_request, response) => {
  response.status(404).json({ error: 'API route not found.' });
});

app.use((error, _request, response, _next) => {
  if (error?.code === 11000) {
    return response.status(409).json({ error: 'A student with this roll number already exists.' });
  }
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    const details = error instanceof mongoose.Error.ValidationError
      ? Object.values(error.errors).map((entry) => entry.message)
      : [error.message];
    return response.status(400).json({ error: details.join(' ') });
  }
  if (error?.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' });
  }
  if (error?.message?.includes('not allowed by CORS')) {
    return response.status(403).json({ error: error.message });
  }

  console.error(error);
  return response.status(500).json({ error: 'An unexpected server error occurred.' });
});

export default app;
