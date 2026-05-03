const Student = require('../models/Student');
const User = require('../models/User');
const FeeStructure = require('../models/FeeStructure');
const FeeInvoice = require('../models/FeeInvoice');

exports.getStudents = async (req, res) => {
    try {
        const { page = 1, limit = 50 } = req.query;
        
        // Advanced Aggregation to avoid N+1 queries
        const students = await Student.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'user',
                    foreignField: '_id',
                    as: 'userInfo'
                }
            },
            { $unwind: '$userInfo' },
            {
                $lookup: {
                    from: 'classrooms',
                    localField: 'classroom',
                    foreignField: '_id',
                    as: 'classroomInfo'
                }
            },
            { $unwind: { path: '$classroomInfo', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'feeinvoices',
                    let: { studentId: '$_id' },
                    pipeline: [
                        { $match: { 
                            $expr: { 
                                $and: [
                                    { $eq: ['$student', '$$studentId'] },
                                    { $in: ['$status', ['unpaid', 'partial']] }
                                ]
                            }
                        }},
                        { $group: { _id: null, total: { $sum: '$amount' } } }
                    ],
                    as: 'balance'
                }
            },
            {
                $project: {
                    id: '$_id',
                    name: '$userInfo.name',
                    email: '$userInfo.email',
                    roll_number: 1,
                    classroom: '$classroomInfo',
                    admission_date: 1,
                    fee_balance: { $ifNull: [{ $arrayElemAt: ['$balance.total', 0] }, 0] },
                    created_at: 1
                }
            },
            { $sort: { created_at: -1 } },
            { $skip: (page - 1) * limit },
            { $limit: parseInt(limit) }
        ]);

        res.json({ data: students });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.createStudent = async (req, res) => {
    try {
        const { name, email, password, classroom_id, roll_number, admission_date, fee_amount, fee_type_id } = req.body;

        // Create User
        const user = new User({ name, email, password, role: 'student' });
        await user.save();

        // Create Student
        const student = new Student({
            user: user._id,
            classroom: classroom_id,
            roll_number,
            admission_date: admission_date || Date.now()
        });
        await student.save();

        // Optional Fee Invoice creation
        if (fee_amount && fee_type_id) {
            let structure = await FeeStructure.findOne({ classroom: classroom_id, fee_type: fee_type_id });
            if (!structure) {
                structure = new FeeStructure({ classroom: classroom_id, fee_type: fee_type_id, amount: fee_amount });
                await structure.save();
            }

            const invoice = new FeeInvoice({
                student: student._id,
                structure: structure._id,
                amount: fee_amount,
                due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                status: 'unpaid'
            });
            await invoice.save();
        }

        const populated = await Student.findById(student._id).populate('user').populate('classroom');
        res.status(201).json({ 
            data: {
                id: populated._id,
                name: populated.user.name,
                email: populated.user.email,
                roll_number: populated.roll_number,
                classroom: populated.classroom,
                admission_date: populated.admission_date,
                fee_balance: 0,
                created_at: populated.createdAt
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.updateStudent = async (req, res) => {
    try {
        const { name, classroom_id, roll_number, admission_date } = req.body;
        const student = await Student.findById(req.params.id).populate('user');
        if (!student) return res.status(404).json({ message: 'Student not found' });

        if (name) {
            student.user.name = name;
            await student.user.save();
        }

        student.classroom = classroom_id || student.classroom;
        student.roll_number = roll_number || student.roll_number;
        student.admission_date = admission_date || student.admission_date;
        
        await student.save();
        
        const populated = await Student.findById(student._id).populate('user').populate('classroom');
        res.json({ 
            data: {
                id: populated._id,
                name: populated.user.name,
                email: populated.user.email,
                roll_number: populated.roll_number,
                classroom: populated.classroom,
                admission_date: populated.admission_date,
                fee_balance: 0,
                created_at: populated.createdAt
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });

        await User.findByIdAndDelete(student.user);
        await Student.findByIdAndDelete(req.params.id);

        res.json({ message: 'Student deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
