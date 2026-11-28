require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Pizza = require('./models/Pizza');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'forno-admin-2024';

app.use(express.json({ limit: '100kb' }));
app.use(cors());
app.use(express.static('public'));

/* ---------- Simple admin auth middleware ---------- */
function requireAdmin(req, res, next) {
  const provided = req.header('x-admin-key');
  if (provided !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

/* ---------- Public read routes (no auth) ---------- */
app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', uptime: process.uptime() })
);

app.get('/api/items', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.available === 'true') filter.available = true;
    const items = await Pizza.find(filter).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/items/:id', async (req, res) => {
  try {
    const item = await Pizza.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Pizza not found' });
    res.json(item);
  } catch (err) {
    if (err.kind === 'ObjectId') return res.status(400).json({ error: 'Invalid ID' });
    res.status(500).json({ error: err.message });
  }
});

/* ---------- Admin login (validates password) ---------- */
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (password === ADMIN_PASSWORD) {
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Wrong password' });
});

/* ---------- Protected write routes ---------- */
app.post('/api/items', requireAdmin, async (req, res) => {
  try {
    const { name, price, description, category, image, available } = req.body;
    if (!name || price == null || !description) {
      return res.status(400).json({ error: 'name, price and description are required' });
    }
    const item = await Pizza.create({ name, price, description, category, image, available });
    res.status(201).json(item);
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/items/:id', requireAdmin, async (req, res) => {
  try {
    const item = await Pizza.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!item) return res.status(404).json({ error: 'Pizza not found' });
    res.json(item);
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/items/:id', requireAdmin, async (req, res) => {
  try {
    const item = await Pizza.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: 'Pizza not found' });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------- Clean URLs ---------- */
app.get('/admin', (req, res) => res.sendFile(__dirname + '/public/admin.html'));
app.get('/admin/*', (req, res) => res.sendFile(__dirname + '/public/admin.html'));

/* ---------- Connect + start ---------- */
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () =>
      console.log(`🍕 Server: http://localhost:${PORT}  |  Admin: http://localhost:${PORT}/admin`)
    );
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });