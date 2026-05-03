const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { getDescriptors, enrollFace, removeFace, markFaceAttendance } = require('../controllers/faceController');

// Get all enrolled face descriptors (admin + teacher)
router.get('/descriptors', auth, getDescriptors);

// Enroll a student's face (admin only)
router.post('/enroll', auth, authorize('admin'), enrollFace);

// Remove a student's face enrollment (admin only)
router.delete('/enroll/:studentId', auth, authorize('admin'), removeFace);

// Mark attendance via face recognition (admin + teacher)
router.post('/mark-attendance', auth, authorize('admin', 'teacher'), markFaceAttendance);

module.exports = router;
