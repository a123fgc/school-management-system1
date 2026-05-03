const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject: { type: String, required: true },
    score: { type: Number, required: true },
    grade_letter: { type: String, required: true },
    remarks: { type: String },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Grade', gradeSchema);
