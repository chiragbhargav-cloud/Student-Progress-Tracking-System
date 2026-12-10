import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { Router } from 'express';
import User from '../models/User.js';

const router = Router();
const scrypt = promisify(scryptCallback);
const normalizeEmail = (email) => typeof email === 'string' ? email.trim().toLowerCase() : '';

async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

async function verifyPassword(password, storedHash) {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derivedKey = await scrypt(password, salt, 64);
  const storedKey = Buffer.from(keyHex, 'hex');
  return storedKey.length === derivedKey.length && timingSafeEqual(storedKey, derivedKey);
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role || 'teacher' };
}

async function createSession(user) {
  const token = randomBytes(32).toString('hex');
  user.tokenHash = hashToken(token);
  await user.save();
  return token;
}

router.post('/register', async (request, response) => {
  const name = typeof request.body.name === 'string' ? request.body.name.trim() : '';
  const email = normalizeEmail(request.body.email);
  const password = typeof request.body.password === 'string' ? request.body.password : '';

  if (!name) return response.status(400).json({ error: 'Name is required.' });
  if (!email || !email.includes('@')) return response.status(400).json({ error: 'A valid email is required.' });
  if (password.length < 6) return response.status(400).json({ error: 'Password must be at least 6 characters.' });
  if (await User.findOne({ email })) return response.status(409).json({ error: 'An account with this email already exists.' });

  const accountCount = await User.countDocuments();
  const role = accountCount === 0 ? 'admin' : 'teacher';
  const user = await User.create({ name, email, passwordHash: await hashPassword(password), role });
  const token = await createSession(user);
  return response.status(201).json({ user: publicUser(user), token });
});

router.post('/login', async (request, response) => {
  const email = normalizeEmail(request.body.email);
  const password = typeof request.body.password === 'string' ? request.body.password : '';
  const user = await User.findOne({ email });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return response.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = await createSession(user);
  return response.json({ user: publicUser(user), token });
});

router.post('/logout', requireAuth, async (request, response) => {
  request.user.tokenHash = '';
  await request.user.save();
  response.status(204).end();
});

router.get('/me', requireAuth, (request, response) => {
  response.json({ user: publicUser(request.user) });
});

export async function requireAuth(request, response, next) {
  const authorization = request.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return response.status(401).json({ error: 'Please log in first.' });

  const user = await User.findOne({ tokenHash: hashToken(token) });
  if (!user) return response.status(401).json({ error: 'Your session has expired. Please log in again.' });

  request.user = user;
  return next();
}

export default router;
