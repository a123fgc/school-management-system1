const Classroom = require('../models/Classroom');
const Student = require('../models/Student');

exports.getClassrooms = async (req, res) => {
    try {
        const classrooms = await Classroom.find().populate({
            path: 'teacher',
            populate: { path: 'user', select: 'name' }
        });
        
        const formattedClassrooms = await Promise.all(classrooms.map(async (cls) => {
            const students_count = await Student.countDocuments({ classroom: cls._id });
            return {
                id: cls._id,
                name: cls.name,
                capacity: cls.capacity,
                teacher_id: cls.teacher?._id,
                teacher_name: cls.teacher?.user?.name || 'Not Assigned',
                students_count: students_count
            };
        }));
        
        res.json({ data: formattedClassrooms });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.createClassroom = async (req, res) => {
    try {
        const { name, capacity, teacher_id, room } = req.body;
        const classroom = new Classroom({
            name,
            capacity,
            teacher: teacher_id || null,
            room
        });
        await classroom.save();
        
        const populated = await Classroom.findById(classroom._id).populate({
            path: 'teacher',
            populate: { path: 'user', select: 'name' }
        });

        res.status(201).json({ 
            data: {
                id: populated.id,
                name: populated.name,
                capacity: populated.capacity,
                teacher_id: populated.teacher?.id,
                teacher_name: populated.teacher?.user?.name || 'Not Assigned',
                students_count: 0
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.updateClassroom = async (req, res) => {
    try {
        const { name, capacity, teacher_id, room } = req.body;
        const classroom = await Classroom.findByIdAndUpdate(req.params.id, {
            name,
            capacity,
            teacher: teacher_id || null,
            room
        }, { new: true });
        
        const populated = await Classroom.findById(classroom._id).populate({
            path: 'teacher',
            populate: { path: 'user', select: 'name' }
        });

        const students_count = await Student.countDocuments({ classroom: populated._id });

        res.json({ 
            data: {
                id: populated._id,
                name: populated.name,
                capacity: populated.capacity,
                teacher_id: populated.teacher?._id,
                teacher_name: populated.teacher?.user?.name || 'Not Assigned',
                students_count: students_count
            }
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.deleteClassroom = async (req, res) => {
    try {
        await Classroom.findByIdAndDelete(req.params.id);
        res.json({ message: 'Classroom deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
