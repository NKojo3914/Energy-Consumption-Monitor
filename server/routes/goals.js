// Energy goals for the logged-in user. Mounted behind the auth middleware,
// so req.user is the decoded JWT ({ id, email, name, role }).
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

// Parse and validate goal fields. `partial` allows updates with only some fields.
function parseGoal(body, partial = false) {
  const data = {};
  const errors = [];

  if (body.targetKwh !== undefined) {
    const target = Number(body.targetKwh);
    if (!Number.isFinite(target) || target <= 0) errors.push('targetKwh must be a positive number');
    else data.targetKwh = target;
  } else if (!partial) errors.push('targetKwh is required');

  for (const field of ['startDate', 'endDate']) {
    if (body[field] !== undefined) {
      const date = new Date(body[field]);
      if (Number.isNaN(date.getTime())) errors.push(`${field} must be a valid date`);
      else data[field] = date;
    } else if (!partial) errors.push(`${field} is required`);
  }

  if (data.startDate && data.endDate && data.endDate <= data.startDate) {
    errors.push('endDate must be after startDate');
  }
  return { data, errors };
}

// Add usedKwh: the sum of the user's readings within the goal's date range.
async function withProgress(goal) {
  const { _sum } = await prisma.reading.aggregate({
    _sum: { value: true },
    where: { userId: goal.userId, timestamp: { gte: goal.startDate, lte: goal.endDate } },
  });
  return { ...goal, usedKwh: _sum.value || 0 };
}

async function findOwnGoal(req, res) {
  const goal = await prisma.goal.findUnique({ where: { id: req.params.id } });
  if (!goal || goal.userId !== req.user.id) {
    res.status(404).json({ error: 'Goal not found' });
    return null;
  }
  return goal;
}

// GET /api/goals
router.get('/', async (req, res) => {
  try {
    const goals = await prisma.goal.findMany({
      where: { userId: req.user.id },
      orderBy: { startDate: 'desc' },
    });
    res.json(await Promise.all(goals.map(withProgress)));
  } catch (err) {
    res.status(500).json({ error: 'Error fetching goals', details: err.message });
  }
});

// GET /api/goals/:id
router.get('/:id', async (req, res) => {
  try {
    const goal = await findOwnGoal(req, res);
    if (goal) res.json(await withProgress(goal));
  } catch (err) {
    res.status(500).json({ error: 'Error fetching goal', details: err.message });
  }
});

// POST /api/goals
router.post('/', async (req, res) => {
  const { data, errors } = parseGoal(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join('; ') });
  try {
    const goal = await prisma.goal.create({ data: { ...data, userId: req.user.id } });
    res.status(201).json(await withProgress(goal));
  } catch (err) {
    res.status(500).json({ error: 'Error creating goal', details: err.message });
  }
});

// PUT /api/goals/:id
router.put('/:id', async (req, res) => {
  const { data, errors } = parseGoal(req.body, true);
  if (errors.length) return res.status(400).json({ error: errors.join('; ') });
  try {
    const existing = await findOwnGoal(req, res);
    if (!existing) return;
    const merged = { ...existing, ...data };
    if (merged.endDate <= merged.startDate) {
      return res.status(400).json({ error: 'endDate must be after startDate' });
    }
    const goal = await prisma.goal.update({ where: { id: existing.id }, data });
    res.json(await withProgress(goal));
  } catch (err) {
    res.status(500).json({ error: 'Error updating goal', details: err.message });
  }
});

// DELETE /api/goals/:id
router.delete('/:id', async (req, res) => {
  try {
    const existing = await findOwnGoal(req, res);
    if (!existing) return;
    await prisma.goal.delete({ where: { id: existing.id } });
    res.json({ message: 'Goal deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Error deleting goal', details: err.message });
  }
});

module.exports = router;
