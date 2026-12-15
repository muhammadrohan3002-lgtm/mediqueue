const express = require('express');
const bcrypt = require('bcryptjs');
const { getCollection, serializeDoc } = require('../config/db');
const { signUserToken, verifyToken } = require('../middleware/auth');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_SALT_ROUNDS = 10;

function sanitizeUser(user) {
  return {
    _id: user._id ? String(user._id) : undefined,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

/**
 * POST /auth/register
 * Validates user input, prevents duplicate email accounts, hashes password with bcryptjs,
 * and saves the user profile in the `users` collection.
 */
router.post('/auth/register', async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};

    if (typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Full name must be at least 2 characters.' });
    }
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();
    const users = getCollection('users');

    const existing = await users.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const newUser = {
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      createdAt: new Date(),
    };

    const result = await users.insertOne(newUser);
    res.status(201).json({
      message: 'Registration successful! Please log in to continue.',
      user: sanitizeUser({ ...newUser, _id: result.insertedId }),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    next(err);
  }
});

/**
 * POST /auth/login
 * Verifies email and password against the stored bcrypt hash and issues a JWT.
 */
router.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = getCollection('users');
    const user = await users.findOne({ email: normalizedEmail });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const safeUser = sanitizeUser(user);
    const token = signUserToken({
      id: safeUser._id,
      email: safeUser.email,
      name: safeUser.name,
    });

    res.json({
      message: 'Login successful!',
      token,
      user: safeUser,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /auth/me
 * Returns the currently authenticated user's profile without exposing passwordHash.
 */
router.get('/auth/me', verifyToken, async (req, res, next) => {
  try {
    const users = getCollection('users');
    const user = await users.findOne({ email: req.user.email });
    if (!user) {
      return res.status(404).json({ message: 'User account not found.' });
    }
    const serialized = serializeDoc(user);
    delete serialized.passwordHash;
    res.json(serialized);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
