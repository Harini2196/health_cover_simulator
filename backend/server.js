// server.js
const express = require('express');
const cors = require('cors');
const { initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

async function start() {
  // sql.js loads its WASM binary asynchronously, so the database must be
  // ready before any route touches it. Routes are only required/mounted
  // after this resolves.
  await initDb();

  const quotesRouter = require('./routes/quotes');
  app.use('/api/quotes', quotesRouter);

  // Fallback 404 for unknown API routes (keeps the API from ever hanging silently)
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

  app.listen(PORT, () => {
    console.log(`HealthCoverSim backend running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
