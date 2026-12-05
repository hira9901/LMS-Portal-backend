const mongoose = require('mongoose'); const { Schema } = mongoose;
const m = (n, s) => mongoose.models[n] || mongoose.model(n, s);
exports.User = m('User', new Schema({
  name: String, email: { type: String, unique: true, lowercase: true }, password: String,
  role: { type: String, enum: ['student', 'instructor'], default: 'student' }
}, { timestamps: true }));
exports.Course = m('Course', new Schema({
  title: String, description: String, category: { type: String, default: 'General' },
  level: { type: String, default: 'Beginner' }, thumbnail: String,
  instructor: { type: Schema.Types.ObjectId, ref: 'User' },
  lessons: [{ title: String, videoUrl: String, content: String }]
}, { timestamps: true }));
const E = new Schema({ user: { type: Schema.Types.ObjectId, ref: 'User' }, course: { type: Schema.Types.ObjectId, ref: 'Course' }, completed: [String] }, { timestamps: true });
E.index({ user: 1, course: 1 }, { unique: true });
exports.Enrollment = m('Enrollment', E);
