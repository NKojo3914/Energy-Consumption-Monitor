const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();
const auth = require('./middleware/auth');
const { FRONTEND_ORIGINS } = require('./config');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(morgan('dev'));
app.use(express.json());
app.use(cors({
  origin: FRONTEND_ORIGINS,
  credentials: true
}));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/readings', auth, require('./routes/reading'));
app.use('/api/devices', auth, require('./routes/devices'));
app.use('/api/goals', auth, require('./routes/goals'));
app.use('/api/user', require('./routes/user'));

// Health check for the hosting platform.
app.get('/healthz', (req, res) => res.json({ ok: true }));

app.get('/', (req, res) => {
  res.send('Energy Monitor Backend is running');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
