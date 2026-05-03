const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    capacity: { type: Number, default: 30 },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
    created_at: { type: Date, default: Date.now }
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

classroomSchema.virtual('id').get(function() {
    return this._id.toHexString();
});

module.exports = mongoose.model('Classroom', classroomSchema);
