const express = require('express');
const db = require('../config/db');

const router = express.Router();

// Public list of schemes (farmer can view without login for awareness)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, title, description, category, eligibility, link, updated_at FROM schemes ORDER BY updated_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch schemes.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM schemes WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Scheme not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch scheme.' });
  }
});
module.exports = router;
