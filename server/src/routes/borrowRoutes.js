const express = require('express');
const { createBorrowRequest, getMyRequests, updateRequestStatus, returnResource, lenderReview } = require('../controllers/borrowController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createBorrowRequest);
router.get('/my-requests', protect, getMyRequests);
router.put('/:id/status', protect, updateRequestStatus);
router.post('/:id/return', protect, returnResource);
router.post('/:id/lender-review', protect, lenderReview);

module.exports = router;
