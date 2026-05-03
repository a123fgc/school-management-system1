const express = require('express');
const router = express.Router();
const { getNotices, createNotice, deleteNotice } = require('../controllers/noticeController');
const { auth, authorize } = require('../middleware/auth');

router.get('/', auth, getNotices);
router.post('/', auth, authorize('admin'), createNotice);
router.delete('/:id', auth, authorize('admin'), deleteNotice);

module.exports = router;
