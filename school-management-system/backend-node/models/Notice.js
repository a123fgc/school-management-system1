const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    target_role: { type: String, enum: ['all', 'teacher', 'student'], default: 'all' },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notice', noticeSchema);
