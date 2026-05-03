const Student = require('../models/Student');
const Attendance = require('../models/Attendance');

/**
 * GET /api/face/descriptors
 * Returns all students with an enrolled face descriptor.
 * Used by the frontend to build the label descriptor set for recognition.
 */
const getDescriptors = async (req, res) => {
    try {
        const students = await Student.find({ faceDescriptor: { $ne: null, $not: { $size: 0 } } })
            .populate('user', 'name email')
            .lean();

        const result = students.map(s => ({
            studentId: s._id,
            rollNumber: s.roll_number,
            name: s.user?.name ?? 'Unknown',
            descriptor: s.faceDescriptor,
        }));

        res.json({ success: true, data: result });
    } catch (err) {
        console.error('getDescriptors error:', err);
        res.status(500).json({ message: 'Server error fetching descriptors' });
    }
};

/**
 * POST /api/face/enroll
 * Body: { studentId, descriptor: number[] }
 * Saves/updates a student's face descriptor.
 */
const enrollFace = async (req, res) => {
    try {
        const { studentId, descriptor } = req.body;

        if (!studentId || !Array.isArray(descriptor) || descriptor.length !== 128) {
            return res.status(400).json({ message: 'Invalid payload: need studentId and 128-float descriptor array' });
        }

        const student = await Student.findByIdAndUpdate(
            studentId,
            { faceDescriptor: descriptor },
            { new: true }
        ).populate('user', 'name');

        if (!student) return res.status(404).json({ message: 'Student not found' });

        res.json({ success: true, message: `Face enrolled for ${student.user?.name}`, studentId: student._id });
    } catch (err) {
        console.error('enrollFace error:', err);
        res.status(500).json({ message: 'Server error enrolling face' });
    }
};

/**
 * DELETE /api/face/enroll/:studentId
 * Removes the face descriptor from a student.
 */
const removeFace = async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.studentId,
            { faceDescriptor: null },
            { new: true }
        ).populate('user', 'name');

        if (!student) return res.status(404).json({ message: 'Student not found' });

        res.json({ success: true, message: `Face removed for ${student.user?.name}` });
    } catch (err) {
        console.error('removeFace error:', err);
        res.status(500).json({ message: 'Server error removing face' });
    }
};

/**
 * POST /api/face/mark-attendance
 * Body: { studentId, date, status }
 * Marks attendance for a recognized student.
 */
const markFaceAttendance = async (req, res) => {
    try {
        const { studentId, date, status = 'present' } = req.body;

        if (!studentId || !date) {
            return res.status(400).json({ message: 'studentId and date are required' });
        }

        const attendanceDate = new Date(date);
        attendanceDate.setHours(0, 0, 0, 0);
        const nextDay = new Date(attendanceDate);
        nextDay.setDate(nextDay.getDate() + 1);

        // Prevent duplicates for the same student on the same day
        const existing = await Attendance.findOne({
            student: studentId,
            date: { $gte: attendanceDate, $lt: nextDay }
        });

        if (existing) {
            return res.json({ success: true, message: 'Attendance already marked', alreadyMarked: true });
        }

        const record = await Attendance.create({
            student: studentId,
            date: attendanceDate,
            status,
        });

        res.status(201).json({ success: true, message: 'Attendance marked via face recognition', data: record });
    } catch (err) {
        console.error('markFaceAttendance error:', err);
        res.status(500).json({ message: 'Server error marking attendance' });
    }
};

module.exports = { getDescriptors, enrollFace, removeFace, markFaceAttendance };
