const mongoose = require('mongoose');

const feeInvoiceSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    structure: { type: mongoose.Schema.Types.ObjectId, ref: 'FeeStructure', required: true },
    amount: { type: Number, required: true },
    due_date: { type: Date, required: true },
    status: { type: String, enum: ['unpaid', 'partial', 'paid'], default: 'unpaid' },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FeeInvoice', feeInvoiceSchema);
