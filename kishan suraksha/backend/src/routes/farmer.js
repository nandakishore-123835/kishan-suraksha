const express = require('express');
const db = require('../config/db');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// Get current farmer profile
router.get('/profile', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, phone, district, state, preferred_language, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'User not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
});

// Add/update farm
router.post('/farms', async (req, res) => {
  try {
    const { name, area_acres, district, state, lat, lng } = req.body;
    if (!name || !area_acres) {
      return res.status(400).json({ error: 'Farm name and area (acres) required.' });
    }
    await db.query(
      'INSERT INTO farms (user_id, name, area_acres, district, state, lat, lng) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, name, area_acres, district || null, state || null, lat || null, lng || null]
    );
    const [rows] = await db.query('SELECT * FROM farms WHERE user_id = ? ORDER BY id DESC LIMIT 1', [req.user.id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add farm.' });
  }
});

router.get('/farms', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM farms WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch farms.' });
  }
});

// Add crop to a farm
router.post('/crops', async (req, res) => {
  try {
    const { farm_id, crop_name, season, sowing_date, area_acres } = req.body;
    if (!farm_id || !crop_name) {
      return res.status(400).json({ error: 'Farm ID and crop name required.' });
    }
    const [farms] = await db.query('SELECT id FROM farms WHERE user_id = ? AND id = ?', [req.user.id, farm_id]);
    if (!farms.length) return res.status(403).json({ error: 'Farm not found.' });
    await db.query(
      'INSERT INTO crops (farm_id, crop_name, season, sowing_date, area_acres) VALUES (?, ?, ?, ?, ?)',
      [farm_id, crop_name, season || null, sowing_date || null, area_acres || null]
    );
    const [rows] = await db.query('SELECT * FROM crops WHERE farm_id = ? ORDER BY id DESC LIMIT 1', [farm_id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add crop.' });
  }
});

router.get('/crops', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT c.*, f.name AS farm_name FROM crops c JOIN farms f ON c.farm_id = f.id WHERE f.user_id = ?',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch crops.' });
  }
});

module.exports = router;
