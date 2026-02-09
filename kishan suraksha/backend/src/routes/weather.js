const express = require('express');
const db = require('../config/db');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get weather for farmer's location (uses first farm or lat/lng from body)
router.get('/', auth, async (req, res) => {
  try {
    let lat = req.query.lat;
    let lng = req.query.lng;
    if (!lat || !lng) {
      const [farms] = await db.query('SELECT lat, lng FROM farms WHERE user_id = ? LIMIT 1', [req.user.id]);
      if (farms.length && farms[0].lat && farms[0].lng) {
        lat = farms[0].lat;
        lng = farms[0].lng;
      } else {
        // Default to India center if no farm location
        lat = lat || 20.5937;
        lng = lng || 78.9629;
      }
    }
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&timezone=Asia/Kolkata&forecast_days=3`;
    const response = await fetch(url);
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch weather.' });
  }
});

module.exports = router;
