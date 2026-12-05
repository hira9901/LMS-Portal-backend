const r = require('express').Router(); const { Course, Enrollment } = require('../models'); const { protect, h } = require('../middleware');
r.use(protect);
r.get('/', h(async (req, res) => res.json(await Enrollment.find({ user: req.user._id }).populate('course').sort('-updatedAt'))));
r.get('/:courseId', h(async (req, res) => res.json(await Enrollment.findOne({ user: req.user._id, course: req.params.courseId }))));
r.post('/:courseId', h(async (req, res) => {
  if (!(await Course.exists({ _id: req.params.courseId }))) return res.status(404).json({ message: 'Course not found' });
  const e = await Enrollment.findOneAndUpdate({ user: req.user._id, course: req.params.courseId }, {}, { upsert: true, new: true, setDefaultsOnInsert: true });
  res.status(201).json(e);
}));
r.post('/:courseId/complete/:lessonId', h(async (req, res) => {
  const e = await Enrollment.findOne({ user: req.user._id, course: req.params.courseId });
  if (!e) return res.status(404).json({ message: 'You are not enrolled in this course' });
  const i = e.completed.indexOf(req.params.lessonId);
  i >= 0 ? e.completed.splice(i, 1) : e.completed.push(req.params.lessonId);
  res.json(await e.save());
}));
module.exports = r;
