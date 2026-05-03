const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    classroom: { type: mongoose.Schema.Types.ObjectId, ref: 'Classroom' },
    roll_number: { type: String, required: true, unique: true },
    admission_date: { type: Date, default: Date.now },
    created_at: { type: Date, default: Date.now },
    faceDescriptor: { type: [Number], default: null }  // 128-float face embedding
}, {
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Set virtual 'id'
studentSchema.virtual('id').get(function() {
    return this._id.toHexString();
});

module.exports = mongoose.model('Student', studentSchema);
