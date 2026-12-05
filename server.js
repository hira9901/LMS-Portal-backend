require('dotenv').config();
const express = require('express'), cors = require('cors'), mongoose = require('mongoose');
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : '*' }));
app.use(express.json());

// Cached DB connection (required for Vercel serverless)
let conn;
app.use(async (req, res, next) => {
  try { if (!conn) conn = mongoose.connect(process.env.MONGO_URI); await conn; next(); }
  catch (e) { conn = null; res.status(500).json({ message: 'Database connection failed' }); }
});

app.get('/', (q, r) => r.json({ message: 'LMS API running' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/enrollments', require('./routes/enrollments'));
app.use((e, q, r, n) => r.status(e.status || 500).json({ message: e.message }));

if (!process.env.VERCEL) app.listen(process.env.PORT || 5000, () => console.log('API running on port ' + (process.env.PORT || 5000)));
module.exports = app;
