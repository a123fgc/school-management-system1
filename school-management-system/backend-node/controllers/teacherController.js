const Teacher = require('../models/Teacher');
const User = require('../models/User');

exports.getTeachers = async (req, res) => {
    try {
        const { page = 1, limit = 50 } = req.query;
        const teachers = await Teacher.find()
            .populate('user', 'name email')
            .sort({ created_at: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const formattedTeachers = teachers.map(teacher => ({
            id: teacher.id,
            name: teacher.user?.name || 'Unknown',
            email: teacher.user?.email || 'N/A',
            subject: teacher.specialization,
            created_at: teacher.created_at
        }));
        res.json({ data: formattedTeachers });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.createTeacher = async (req, res) => {
    try {
        const { name, email, password, specialization } = req.body;
        
        const user = new User({ name, email, password, role: 'teacher' });
        await user.save();

        const teacher = new Teacher({ user: user._id, specialization });
        await teacher.save();

        res.status(201).json({ 
            data: {
                id: teacher._id,
                name: user.name,
                email: user.email,
                subject: teacher.specialization,
                created_at: teacher.created_at
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.updateTeacher = async (req, res) => {
    try {
        const { name, email, specialization } = req.body;
        const teacher = await Teacher.findById(req.params.id).populate('user');
        if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

        if (name) {
            teacher.user.name = name;
            if (email) teacher.user.email = email;
            await teacher.user.save();
        }

        teacher.specialization = specialization || teacher.specialization;
        await teacher.save();

        res.json({ 
            data: {
                id: teacher._id,
                name: teacher.user.name,
                email: teacher.user.email,
                subject: teacher.specialization,
                created_at: teacher.created_at
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.deleteTeacher = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

        await User.findByIdAndDelete(teacher.user);
        await Teacher.findByIdAndDelete(req.params.id);

        res.json({ message: 'Teacher deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
