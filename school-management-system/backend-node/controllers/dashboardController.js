const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Classroom = require('../models/Classroom');
const Notice = require('../models/Notice');
const FeeInvoice = require('../models/FeeInvoice');
const FeePayment = require('../models/FeePayment');

exports.getDashboardData = async (req, res) => {
    try {
        const total_students = await Student.countDocuments();
        const total_teachers = await Teacher.countDocuments();
        const total_classrooms = await Classroom.countDocuments();
        
        const recent_notices = await Notice.find().sort({ created_at: -1 }).limit(5);
        
        const invoiceStats = await FeeInvoice.aggregate([
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        
        const paymentStats = await FeePayment.aggregate([
            { $group: { _id: null, total: { $sum: '$amount_paid' } } }
        ]);

        const totalExpected = invoiceStats[0]?.total || 0;
        const total_revenue = paymentStats[0]?.total || 0;
        const pending_fees = totalExpected - total_revenue;

        res.json({
            data: {
                total_students,
                total_teachers,
                total_classrooms,
                total_revenue,
                pending_fees,
                recent_notices,
                revenue_trend: [] 
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
