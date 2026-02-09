const express = require('express');
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();
router.use(auth);
router.use(adminOnly);

// List all farmers
router.get('/farmers', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, phone, district, state, created_at FROM users WHERE role = ? ORDER BY created_at DESC',
      ['farmer']
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch farmers.' });
  }
});

// List all SOS alerts
router.get('/sos', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, u.name AS farmer_name, u.phone AS farmer_phone 
       FROM sos_alerts s 
       LEFT JOIN users u ON s.user_id = u.id 
       ORDER BY s.created_at DESC`
    );
    res.json(Array.isArray(rows) ? rows : []);
  } catch (err) {
    console.error('Admin SOS list error:', err);
    res.status(500).json({ error: 'Failed to fetch SOS alerts.' });
  }
});

// Update SOS status (acknowledged, resolved)
router.patch('/sos/:id', async (req, res) => {
  try {
    const { status } = req.body; // e.g. 'acknowledged', 'resolved'
    await db.query('UPDATE sos_alerts SET status = ?, updated_at = NOW() WHERE id = ?', [status, req.params.id]);
    const [rows] = await db.query('SELECT * FROM sos_alerts WHERE id = ?', [req.params.id]);
    res.json(rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to update SOS.' });
  }
});

// Publish system alert (weather/disaster/advisory)
router.post('/alerts', async (req, res) => {
  try {
    const { type, title, message, severity, district, state } = req.body;
    if (!type || !title || !message) {
      return res.status(400).json({ error: 'Type, title and message required.' });
    }
    await db.query(
      'INSERT INTO system_alerts (type, title, message, severity, district, state) VALUES (?, ?, ?, ?, ?, ?)',
      [type, title, message, severity || 'medium', district || null, state || null]
    );
    const [rows] = await db.query('SELECT * FROM system_alerts ORDER BY id DESC LIMIT 1');
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create alert.' });
  }
});

// Area-wise crop summary (analytics)
router.get('/analytics/crops', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT f.district, f.state, c.crop_name, SUM(c.area_acres) AS total_acres, COUNT(*) AS farm_count
       FROM crops c JOIN farms f ON c.farm_id = f.id
       GROUP BY f.district, f.state, c.crop_name`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch analytics.' });
  }
});

module.exports = router;
