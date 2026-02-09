const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const router = express.Router();

// Register (Farmer or Admin - admin can be seeded)
router.post('/register', async (req, res) => {
  try {
    const { name, phone, password, role = 'farmer', district, state, language = 'en' } = req.body;
    if (!name || !phone || !password) {
      return res.status(400).json({ error: 'Name, phone and password are required.' });
    }
    const [existing] = await db.query('SELECT id FROM users WHERE phone = ?', [phone]);
    if (existing.length) {
      return res.status(400).json({ error: 'Phone number already registered.' });
    }
    const hashed = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (name, phone, password_hash, role, district, state, preferred_language) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, phone, hashed, role, district || null, state || null, language]
    );
    const [rows] = await db.query('SELECT id, name, phone, role FROM users WHERE phone = ?', [phone]);
    const user = rows[0];
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'kisan-suraksha-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    res.status(201).json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ error: 'Phone and password required.' });
    }
    const [rows] = await db.query('SELECT id, name, phone, password_hash, role FROM users WHERE phone = ?', [phone]);
    if (!rows.length) {
      return res.status(401).json({ error: 'Invalid phone or password.' });
    }
    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid phone or password.' });
    }
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'kisan-suraksha-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    res.json({
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role },
      token,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

module.exports = router;
