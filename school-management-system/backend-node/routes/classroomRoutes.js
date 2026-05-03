const express = require('express');
const router = express.Router();
const { getClassrooms, createClassroom, updateClassroom, deleteClassroom } = require('../controllers/classroomController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, getClassrooms);
router.post('/', auth, authorize('admin'), createClassroom);
router.put('/:id', auth, authorize('admin'), updateClassroom);
router.delete('/:id', auth, authorize('admin'), deleteClassroom);

module.exports = router;
