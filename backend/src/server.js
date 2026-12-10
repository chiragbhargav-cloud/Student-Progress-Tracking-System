import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import User from './models/User.js';

const port = Number(process.env.PORT || 47821);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is missing. Copy .env.example to .env and configure MongoDB.');
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  const firstUser = await User.findOne({ role: { $exists: false } }).sort({ createdAt: 1 });
  if (firstUser) {
    await User.updateMany({ role: { $exists: false } }, { $set: { role: 'teacher' } });
    await User.findByIdAndUpdate(firstUser._id, { role: 'admin' });
  } else {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount === 0) {
      const firstAccount = await User.findOne().sort({ createdAt: 1 });
      if (firstAccount) await User.findByIdAndUpdate(firstAccount._id, { role: 'admin' });
    }
  }
  const server = app.listen(port, () => {
    console.log(`Campus API listening on http://localhost:${port}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      server.close(() => {
        mongoose.disconnect().finally(() => process.exit(0));
      });
    });
  }
} catch (error) {
  console.error('Could not start the API or connect to MongoDB:', error.message);
  process.exit(1);
}
