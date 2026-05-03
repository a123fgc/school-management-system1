const mongoose = require('mongoose');

const feeStructureSchema = new mongoose.Schema({
    classroom: { type: mongoose.Schema.Types.ObjectId, ref: 'Classroom', required: true },
    fee_type: { type: mongoose.Schema.Types.ObjectId, ref: 'FeeType', required: true },
    amount: { type: Number, required: true },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FeeStructure', feeStructureSchema);
