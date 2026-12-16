// Energy readings for the logged-in user. Mounted behind the auth middleware,
// so req.user is the decoded JWT; the user ID always comes from the token,
// never from the request.
const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// GET /api/readings - the user's readings, newest first.
// Optional ?from=&to= (ISO dates) to limit the range.
router.get('/', async (req, res) => {
  const where = { userId: req.user.id };
  const range = {};
  for (const [param, op] of [['from', 'gte'], ['to', 'lte']]) {
    if (req.query[param]) {
      const date = new Date(req.query[param]);
      if (Number.isNaN(date.getTime())) return res.status(400).json({ error: `${param} must be a valid date` });
      range[op] = date;
    }
  }
  if (Object.keys(range).length) where.timestamp = range;
  try {
    const readings = await prisma.reading.findMany({ where, orderBy: { timestamp: 'desc' } });
    res.json(readings);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching readings' });
  }
});

// POST /api/readings - add a reading { value, timestamp? }
router.post('/', async (req, res) => {
  const value = Number(req.body.value);
  if (req.body.value === undefined || req.body.value === '' || !Number.isFinite(value) || value < 0) {
    return res.status(400).json({ error: 'value must be a non-negative number' });
  }
  const data = { value, userId: req.user.id };
  if (req.body.timestamp !== undefined) {
    const ts = new Date(req.body.timestamp);
    if (Number.isNaN(ts.getTime())) return res.status(400).json({ error: 'timestamp must be a valid date' });
    data.timestamp = ts;
  }
  try {
    const reading = await prisma.reading.create({ data });
    res.status(201).json(reading);
  } catch (err) {
    res.status(500).json({ error: 'Error creating reading' });
  }
});

// DELETE /api/readings/:id - only the owner can delete.
router.delete('/:id', async (req, res) => {
  try {
    const { count } = await prisma.reading.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    if (count === 0) return res.status(404).json({ error: 'Reading not found' });
    res.json({ message: 'Reading deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Error deleting reading' });
  }
});

module.exports = router;
