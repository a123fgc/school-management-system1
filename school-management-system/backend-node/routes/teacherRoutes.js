const express = require('express');
const router = express.Router();
const { getTeachers, createTeacher, updateTeacher, deleteTeacher } = require('../controllers/teacherController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, getTeachers);
router.post('/', auth, authorize('admin'), createTeacher);
router.put('/:id', auth, authorize('admin'), updateTeacher);
router.delete('/:id', auth, authorize('admin'), deleteTeacher);

module.exports = router;
