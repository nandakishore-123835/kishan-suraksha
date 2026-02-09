const express = require('express');
const db = require('../config/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Create SOS alert (farmer) - requires auth
router.post('/sos', auth, async (req, res) => {
  try {
    const { lat, lng, message } = req.body;
    await db.query(
      'INSERT INTO sos_alerts (user_id, lat, lng, message, status) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, lat || null, lng || null, message || 'Emergency - need assistance', 'pending']
    );
    const [rows] = await db.query('SELECT * FROM sos_alerts WHERE user_id = ? ORDER BY id DESC LIMIT 1', [req.user.id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to send SOS.' });
  }
});

// Get alerts for farmer (by district/state or all)
router.get('/', auth, async (req, res) => {
  try {
    const [user] = await db.query('SELECT district, state FROM users WHERE id = ?', [req.user.id]);
    const district = user[0]?.district;
    const state = user[0]?.state;
    let query = 'SELECT * FROM system_alerts WHERE 1=1';
    const params = [];
    if (district) {
      query += ' AND (district IS NULL OR district = ?)';
      params.push(district);
    }
    if (state) {
      query += ' AND (state IS NULL OR state = ?)';
      params.push(state);
    }
    query += ' ORDER BY created_at DESC LIMIT 50';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch alerts.' });
  }
});

module.exports = router;
