require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { sequelize, User, Loan, Payment } = require('./models');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';

// API
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ where: { email }});
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
    return res.json({ token, role: user.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

function auth(req, res, next){
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch(e){
    return res.status(401).json({ error: 'Invalid token' });
  }
}

app.get('/api/me', auth, async (req, res) => {
  const user = await User.findByPk(req.user.id, { attributes: ['id','name','email','account_number','role']});
  res.json({ user });
});

app.get('/api/dashboard', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId, { attributes: ['id', 'name', 'email', 'account_number', 'role'] });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const loans = await Loan.findAll({ where: { userId }});
    const payments = await Payment.findAll({ where: { userId }});
    res.json({ user, loans, payments });
  } catch(err){
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/admin/members', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
  const members = await User.findAll({ attributes: ['id','name','email','account_number','role']});
  res.json({ members });
});

app.get('/api/admin/loans', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
  const loans = await Loan.findAll();
  res.json({ loans });
});

app.get('/api/admin/payments', auth, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' });
  const payments = await Payment.findAll();
  res.json({ payments });
});

// Serve static frontend build
app.use(express.static(path.join(__dirname, 'frontend_build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend_build', 'index.html'));
});

const port = process.env.PORT || 4000;
sequelize.sync().then(() => {
  console.log('DB connected');
  app.listen(port, () => console.log('Backend listening on', port));
}).catch(err => {
  console.error('DB connection failed', err);
});
