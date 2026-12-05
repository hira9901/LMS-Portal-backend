const r = require('express').Router(), bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const { User } = require('../models'); const { protect, h } = require('../middleware');
const pub = u => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const sign = u => ({ token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }), user: pub(u) });

r.post('/register', h(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10), role: role === 'instructor' ? 'instructor' : 'student' });
  res.status(201).json(sign(u));
}));
r.post('/login', h(async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) return res.status(400).json({ message: 'Invalid email or password' });
  res.json(sign(u));
}));
r.get('/me', protect, (req, res) => res.json({ user: pub(req.user) }));
module.exports = r;
