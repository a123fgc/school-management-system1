const express = require('express');
const router = express.Router();
const { getStudents, createStudent, updateStudent, deleteStudent } = require('../controllers/studentController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, getStudents);
router.post('/', auth, authorize('admin'), createStudent);
router.put('/:id', auth, authorize('admin'), updateStudent);
router.delete('/:id', auth, authorize('admin'), deleteStudent);

module.exports = router;
