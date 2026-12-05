const jwt = require('jsonwebtoken'); const { User } = require('./models');
exports.h = fn => (req, res, next) => fn(req, res, next).catch(next);
exports.protect = async (req, res, next) => {
  try {
    const t = (req.headers.authorization || '').split(' ')[1];
    if (!t) return res.status(401).json({ message: 'Please log in' });
    const { id } = jwt.verify(t, process.env.JWT_SECRET);
    req.user = await User.findById(id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch { res.status(401).json({ message: 'Session expired, please log in again' }); }
};
exports.instructor = (req, res, next) => req.user.role === 'instructor' ? next() : res.status(403).json({ message: 'Instructors only' });
