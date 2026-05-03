const express = require('express');
const router = express.Router();
const { 
    getTypes, storeType, 
    getStructures, storeStructure, 
    getInvoices, generateInvoices, 
    storePayment, getStats 
} = require('../controllers/feeController');
const { auth, authorize } = require('../middleware/auth');

router.get('/types', auth, getTypes);
router.post('/types', auth, authorize('admin'), storeType);

router.get('/structures', auth, getStructures);
router.post('/structures', auth, authorize('admin'), storeStructure);

router.get('/invoices', auth, getInvoices);
router.post('/invoices/generate', auth, authorize('admin'), generateInvoices);

router.post('/payments', auth, authorize('admin'), storePayment);
router.get('/stats', auth, getStats);

module.exports = router;
