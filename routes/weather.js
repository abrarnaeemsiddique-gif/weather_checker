// routes/weather.js
const express = require("express");
const fetch = globalThis.fetch; // use Node's built-in fetch

const router = express.Router();

const KEY = process.env.OPENWEATHER_API_KEY;


function byCityUrl(city, country, path = "weather") {
  const q = encodeURIComponent(
    country ? `${city},${country}` : String(city)
  );
  return `https://api.openweathermap.org/data/2.5/${path}?q=${q}&appid=${KEY}&units=metric`;
}

function byLatLonUrl(lat, lon, path = "weather") {
  return `https://api.openweathermap.org/data/2.5/${path}?lat=${lat}&lon=${lon}&appid=${KEY}&units=metric`;
}

function normCountry(code) {
  return code ? String(code).toLowerCase() : null;
}


router.post("/weather", async (req, res) => {
  try {
    const { city, country, lat, lon } = req.body || {};

    if ((lat == null || lon == null) && !city) {
      return res.status(400).json({ error: "city or lat/lon required" });
    }

    const url =
      lat != null && lon != null
        ? byLatLonUrl(lat, lon, "weather")
        : byCityUrl(city, country, "weather");

    const r = await fetch(url);
    const j = await r.json();

    if (!r.ok) {
      const code = Number(j?.cod) || 500;
      return res.status(code).json({ error: j?.message || "weather error" });
    }

    const payload = {
      city: j.name || city || "",
      country: normCountry(j.sys?.country),
      temp: Math.round(j.main?.temp ?? 0),
      condition: j.weather?.[0]?.description || "",
      icon: j.weather?.[0]?.icon || null, // <— include icon code
    };

    res.json(payload);
  } catch (e) {
    console.error("Weather API error:", e);
    res.status(500).json({ error: "server error" });
  }
});


router.post("/forecast", async (req, res) => {
  try {
    const { city, country, lat, lon } = req.body || {};

    if ((lat == null || lon == null) && !city) {
      return res.status(400).json({ error: "city or lat/lon required" });
    }

    const url =
      lat != null && lon != null
        ? byLatLonUrl(lat, lon, "forecast")
        : byCityUrl(city, country, "forecast");

    const r = await fetch(url);
    const j = await r.json();

    if (String(j?.cod) !== "200") {
      const code = Number(j?.cod) || 500;
      return res.status(code).json({ error: j?.message || "forecast error" });
    }

    // group 3-hour entries by YYYY-MM-DD, pick 12:00 or mid of the day
    const buckets = new Map();
    for (const it of j.list || []) {
      const date = (it.dt_txt || "").slice(0, 10);
      if (!date) continue;
      if (!buckets.has(date)) buckets.set(date, []);
      buckets.get(date).push(it);
    }

    const out = [];
    for (const [date, arr] of buckets) {
      const pick =
        arr.find((x) => x.dt_txt.includes("12:00:00")) ||
        arr[Math.floor(arr.length / 2)];
      out.push({
        date,
        temp: Math.round(pick.main?.temp ?? 0),
        condition: pick.weather?.[0]?.description || "",
        icon: pick.weather?.[0]?.icon || null,
      });
      if (out.length === 5) break; // only five days
    }

    res.json({ list: out });
  } catch (e) {
    console.error("Forecast API error:", e);
    res.status(500).json({ error: "server error" });
  }
});

module.exports = router;
