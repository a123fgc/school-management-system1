const mongoose = require('mongoose');

const feePaymentSchema = new mongoose.Schema({
    invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'FeeInvoice', required: true },
    amount_paid: { type: Number, required: true },
    payment_date: { type: Date, default: Date.now },
    method: { type: String, enum: ['cash', 'bank', 'check'], default: 'cash' },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FeePayment', feePaymentSchema);
