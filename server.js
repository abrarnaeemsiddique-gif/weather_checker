// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const geoRoutes = require('./routes/geo');
const favoritesRoutes = require('./routes/favorites');
const weatherRoutes = require('./routes/weather');

const app = express();

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';
app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

// Health check
app.get('/health', (_req, res) => res.json({ ok: true }));

// API routes (mounted once each)
app.use('/api', authRoutes);
app.use('/api', geoRoutes);
app.use('/api', favoritesRoutes);
app.use('/api', weatherRoutes);

// Optional 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 API running on http://localhost:${PORT}`);
});
