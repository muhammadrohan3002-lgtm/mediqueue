require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, isLocalDbMode } = require('./config/db');
const { ensureSeedData } = require('./data/seedTutors');
const authRoutes = require('./routes/authRoutes');
const tutorRoutes = require('./routes/tutorRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Allow localhost ports during local development
      if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json());

let initPromise = null;

async function ensureReady() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await ensureSeedData();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

// Ensure database connection and seed data before handling API requests
app.use(async (req, res, next) => {
  try {
    await ensureReady();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/', (req, res) => {
  res.json({
    service: 'MediQueue – Tutor Booking System API',
    status: 'running',
    databaseMode: isLocalDbMode() ? 'local-fallback' : 'mongodb',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (req, res) => {
  res.json({ ok: true, databaseMode: isLocalDbMode() ? 'local-fallback' : 'mongodb' });
});

app.use(authRoutes);
app.use(tutorRoutes);
app.use(bookingRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found.` });
});

app.use((err, req, res, next) => {
  console.error('[MediQueue Server Error]', err.message);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error.',
  });
});

module.exports = { app, ensureReady };
