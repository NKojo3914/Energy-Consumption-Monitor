// Devices for the logged-in user. Mounted behind the auth middleware, so
// req.user is the decoded JWT; ownership always comes from the token.
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const router = express.Router();
const prisma = new PrismaClient();

const STATUSES = ['online', 'offline', 'maintenance'];

// Pick only the fields a client may set. `location` also accepts `room`,
// which is what the devices page sends.
function pickDeviceFields(body, partial = false) {
  const data = {};
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : undefined;
  const type = typeof body.type === 'string' ? body.type.trim() : undefined;
  const location = body.location ?? body.room;

  if (name !== undefined) {
    if (!name) errors.push('name cannot be empty');
    else data.name = name;
  } else if (!partial) errors.push('name is required');

  if (type !== undefined) {
    if (!type) errors.push('type cannot be empty');
    else data.type = type;
  } else if (!partial) errors.push('type is required');

  if (location !== undefined) data.location = location === null ? null : String(location);

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) errors.push(`status must be one of ${STATUSES.join(', ')}`);
    else data.status = body.status;
  } else if (body.isOnline !== undefined) {
    data.status = body.isOnline ? 'online' : 'offline';
  }
  return { data, errors };
}

// GET /api/devices
router.get('/', async (req, res) => {
  try {
    const devices = await prisma.device.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'asc' },
    });
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching devices' });
  }
});

// GET /api/devices/:id
router.get('/:id', async (req, res) => {
  try {
    const device = await prisma.device.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!device) return res.status(404).json({ error: 'Device not found' });
    res.json(device);
  } catch (err) {
    res.status(500).json({ error: 'Error fetching device' });
  }
});

// POST /api/devices
router.post('/', async (req, res) => {
  const { data, errors } = pickDeviceFields(req.body);
  if (errors.length) return res.status(400).json({ error: errors.join('; ') });
  try {
    const device = await prisma.device.create({ data: { ...data, userId: req.user.id } });
    res.status(201).json(device);
  } catch (err) {
    res.status(500).json({ error: 'Error creating device' });
  }
});

// PUT /api/devices/:id
router.put('/:id', async (req, res) => {
  const { data, errors } = pickDeviceFields(req.body, true);
  if (errors.length) return res.status(400).json({ error: errors.join('; ') });
  try {
    const { count } = await prisma.device.updateMany({ where: { id: req.params.id, userId: req.user.id }, data });
    if (count === 0) return res.status(404).json({ error: 'Device not found' });
    res.json(await prisma.device.findUnique({ where: { id: req.params.id } }));
  } catch (err) {
    res.status(500).json({ error: 'Error updating device' });
  }
});

// DELETE /api/devices/:id
router.delete('/:id', async (req, res) => {
  try {
    const { count } = await prisma.device.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    if (count === 0) return res.status(404).json({ error: 'Device not found' });
    res.json({ message: 'Device deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Error deleting device' });
  }
});

module.exports = router;
