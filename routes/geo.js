// routes/geo.js
const express = require("express");
const axios = require("axios");
require("dotenv").config();

const router = express.Router();
const KEY =
  process.env.OPENWEATHER_API_KEY || process.env.API_KEY; // your .env key

// POST /api/geo/resolve  { lat, lon }
router.post("/geo/resolve", async (req, res) => {
  try {
    const { lat, lon } = req.body || {};
    if (typeof lat !== "number" || typeof lon !== "number") {
      return res.status(400).json({ error: "lat and lon are required numbers" });
    }

    // OpenWeather reverse geocoding
    const r = await axios.get("https://api.openweathermap.org/geo/1.0/reverse", {
      params: { lat, lon, limit: 1, appid: KEY },
    });

    const g = r.data?.[0];
    if (!g) return res.status(404).json({ error: "location not found" });

    
    const city = g.local_names?.en || g.name || "";
    const country = (g.country || "").toLowerCase();

    res.json({ city, country, lat, lon });
  } catch (err) {
    console.error("Geo resolve error:", err.response?.data || err.message);
    res.status(500).json({ error: "failed to resolve location" });
  }
});

module.exports = router;
