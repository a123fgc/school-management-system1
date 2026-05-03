const FeeType = require('../models/FeeType');
const FeeStructure = require('../models/FeeStructure');
const FeeInvoice = require('../models/FeeInvoice');
const FeePayment = require('../models/FeePayment');
const Student = require('../models/Student');
const mongoose = require('mongoose');

// Fee Types
exports.getTypes = async (req, res) => {
    try {
        const types = await FeeType.find();
        res.json({ data: types });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.storeType = async (req, res) => {
    try {
        const type = new FeeType(req.body);
        await type.save();
        res.status(201).json(type);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Fee Structures
exports.getStructures = async (req, res) => {
    try {
        const structures = await FeeStructure.find().populate('classroom').populate('fee_type');
        res.json(structures);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.storeStructure = async (req, res) => {
    try {
        const structure = new FeeStructure(req.body);
        await structure.save();
        res.status(201).json(structure);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Invoices
exports.getInvoices = async (req, res) => {
    try {
        const invoices = await FeeInvoice.find()
            .populate({ path: 'student', populate: { path: 'user' } })
            .populate({ path: 'structure', populate: { path: 'fee_type' } })
            .sort({ created_at: -1 })
            .limit(100);
        res.json(invoices);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.generateInvoices = async (req, res) => {
    try {
        const { classroom_id, fee_type_id, due_date } = req.body;
        const structure = await FeeStructure.findOne({ classroom: classroom_id, fee_type: fee_type_id });
        if (!structure) return res.status(404).json({ message: 'Fee structure not found' });

        const students = await Student.find({ classroom: classroom_id });
        const invoices = students.map(student => ({
            student: student._id,
            structure: structure._id,
            amount: structure.amount,
            due_date,
            status: 'unpaid'
        }));

        await FeeInvoice.insertMany(invoices);
        res.json({ message: `${invoices.length} invoices generated successfully` });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Payments
exports.storePayment = async (req, res) => {
    try {
        const { fee_invoice_id, amount_paid, payment_date, method } = req.body;
        const payment = new FeePayment({ invoice: fee_invoice_id, amount_paid, payment_date, method });
        await payment.save();

        const invoice = await FeeInvoice.findById(fee_invoice_id);
        const allPayments = await FeePayment.find({ invoice: fee_invoice_id });
        const totalPaid = allPayments.reduce((sum, p) => sum + p.amount_paid, 0);

        if (totalPaid >= invoice.amount) {
            invoice.status = 'paid';
        } else {
            invoice.status = 'partial';
        }
        await invoice.save();

        res.status(201).json(payment);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getStats = async (req, res) => {
    try {
        const invoiceStats = await FeeInvoice.aggregate([
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        const paymentStats = await FeePayment.aggregate([
            { $group: { _id: null, total: { $sum: '$amount_paid' } } }
        ]);

        const totalExpected = invoiceStats[0]?.total || 0;
        const totalCollected = paymentStats[0]?.total || 0;

        res.json({
            data: {
                total_expected: totalExpected,
                total_collected: totalCollected,
                pending: totalExpected - totalCollected,
                trends: [] 
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
