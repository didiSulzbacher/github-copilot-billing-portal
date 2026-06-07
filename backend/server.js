require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
const billingRouter = require('./routes/billing');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(morgan('combined'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false }));

// In development the frontend dev server runs on a different port
if (process.env.NODE_ENV !== 'production') {
  app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
}

app.use(express.json({ limit: '10kb' }));

app.use('/api', billingRouter);

app.get('/health', (_req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// Serve pre-built frontend in production (single container)
if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '..', 'frontend', 'dist');
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`Copilot Billing Portal backend listening on http://localhost:${PORT}`);
  if (!process.env.GITHUB_TOKEN) {
    console.warn('WARNING: GITHUB_TOKEN is not set — all API calls will fail with 401');
  }
  if (!process.env.GITHUB_ORG) {
    console.warn('WARNING: GITHUB_ORG is not set — org must be provided in each request');
  }
});
