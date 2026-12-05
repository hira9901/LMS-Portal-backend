const r = require('express').Router(); const { Course, Enrollment } = require('../models'); const { protect, instructor, h } = require('../middleware');
const own = async (req, res) => {
  const c = await Course.findById(req.params.id);
  if (!c) { res.status(404).json({ message: 'Course not found' }); return null; }
  if (String(c.instructor) !== String(req.user._id)) { res.status(403).json({ message: 'Not your course' }); return null; }
  return c;
};
r.get('/', h(async (req, res) => {
  const { q, category } = req.query, f = {};
  if (q) f.title = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (category) f.category = category;
  res.json(await Course.find(f).populate('instructor', 'name').sort('-createdAt'));
}));
r.get('/mine', protect, instructor, h(async (req, res) => res.json(await Course.find({ instructor: req.user._id }).sort('-createdAt'))));
r.get('/:id', h(async (req, res) => {
  const c = await Course.findById(req.params.id).populate('instructor', 'name');
  if (!c) return res.status(404).json({ message: 'Course not found' });
  res.json(c);
}));
r.post('/', protect, instructor, h(async (req, res) => {
  const { title, description, category, level, thumbnail } = req.body;
  if (!title || !description) return res.status(400).json({ message: 'Title and description are required' });
  res.status(201).json(await Course.create({ title, description, category, level, thumbnail, instructor: req.user._id }));
}));
r.put('/:id', protect, instructor, h(async (req, res) => {
  const c = await own(req, res); if (!c) return;
  ['title', 'description', 'category', 'level', 'thumbnail'].forEach(k => req.body[k] !== undefined && (c[k] = req.body[k]));
  res.json(await c.save());
}));
r.delete('/:id', protect, instructor, h(async (req, res) => {
  const c = await own(req, res); if (!c) return;
  await Enrollment.deleteMany({ course: c._id }); await c.deleteOne(); res.json({ message: 'Course deleted' });
}));
r.post('/:id/lessons', protect, instructor, h(async (req, res) => {
  const c = await own(req, res); if (!c) return;
  if (!req.body.title) return res.status(400).json({ message: 'Lesson title is required' });
  c.lessons.push({ title: req.body.title, videoUrl: req.body.videoUrl, content: req.body.content }); res.status(201).json(await c.save());
}));
r.delete('/:id/lessons/:lid', protect, instructor, h(async (req, res) => {
  const c = await own(req, res); if (!c) return;
  c.lessons.pull(req.params.lid); res.json(await c.save());
}));
module.exports = r;
