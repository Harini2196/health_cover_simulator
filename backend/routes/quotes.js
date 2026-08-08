// routes/quotes.js
// CRUD endpoints for quotes, plus calculation on read (detail/list responses
// include a computed `quote` breakdown - the DB only stores raw inputs, per
// the assignment's recommended approach so the pricing logic lives in one place).

const express = require('express');
const { getDb } = require('../db');
const { calculateQuote } = require('../utils/calc');
const { validateQuoteInput, normalizeQuoteInput } = require('../utils/validation');

const router = express.Router();

function rowToQuoteWithBreakdown(row) {
  const breakdown = calculateQuote(row);
  return { ...row, breakdown };
}

// GET /api/quotes - list all quotes (with computed premiums for the list page)
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT * FROM quotes ORDER BY created_at DESC, id DESC').all();
    const withBreakdown = rows.map(rowToQuoteWithBreakdown);
    res.json(withBreakdown);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch quotes.' });
  }
});

// GET /api/quotes/:id - single quote detail with full breakdown
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid quote id.' });

    const row = db.prepare('SELECT * FROM quotes WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Quote not found.' });

    res.json(rowToQuoteWithBreakdown(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch quote.' });
  }
});

// POST /api/quotes - create a new quote
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const { valid, errors } = validateQuoteInput(req.body);
    if (!valid) return res.status(400).json({ error: 'Validation failed.', errors });

    const data = normalizeQuoteInput(req.body);

    const stmt = db.prepare(`
      INSERT INTO quotes (
        customer_name, cover_type,
        applicant1_age, applicant1_cover_history,
        applicant2_age, applicant2_cover_history,
        hospital_cover, extras_cover,
        payment_frequency, annual_discount, notes
      ) VALUES (
        @customer_name, @cover_type,
        @applicant1_age, @applicant1_cover_history,
        @applicant2_age, @applicant2_cover_history,
        @hospital_cover, @extras_cover,
        @payment_frequency, @annual_discount, @notes
      )
    `);
    const info = stmt.run(data);

    const row = db.prepare('SELECT * FROM quotes WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(rowToQuoteWithBreakdown(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create quote.' });
  }
});

// PUT /api/quotes/:id - update an existing quote
router.put('/:id', (req, res) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid quote id.' });

    const existing = db.prepare('SELECT * FROM quotes WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Quote not found.' });

    const { valid, errors } = validateQuoteInput(req.body);
    if (!valid) return res.status(400).json({ error: 'Validation failed.', errors });

    const data = normalizeQuoteInput(req.body);

    db.prepare(`
      UPDATE quotes SET
        customer_name = @customer_name,
        cover_type = @cover_type,
        applicant1_age = @applicant1_age,
        applicant1_cover_history = @applicant1_cover_history,
        applicant2_age = @applicant2_age,
        applicant2_cover_history = @applicant2_cover_history,
        hospital_cover = @hospital_cover,
        extras_cover = @extras_cover,
        payment_frequency = @payment_frequency,
        annual_discount = @annual_discount,
        notes = @notes
      WHERE id = @id
    `).run({ ...data, id });

    const row = db.prepare('SELECT * FROM quotes WHERE id = ?').get(id);
    res.json(rowToQuoteWithBreakdown(row));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update quote.' });
  }
});

// DELETE /api/quotes/:id
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid quote id.' });

    const info = db.prepare('DELETE FROM quotes WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'Quote not found.' });

    res.json({ success: true, id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete quote.' });
  }
});

module.exports = router;
