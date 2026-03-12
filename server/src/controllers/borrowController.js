const BorrowRequest = require('../models/BorrowRequest');
const Resource = require('../models/Resource');
const User = require('../models/User');
const Notification = require('../models/Notification');

// ─── Trust score adjustment helper ───────────────────────────────────────────
const adjustTrustScore = async (userId, delta) => {
    const user = await User.findById(userId);
    if (!user) return;
    user.trustPoints = Math.max(0, (user.trustPoints || 100) + delta);
    await user.save();
    return user.trustPoints;
};

// ─── Rating average update helper ─────────────────────────────────────────────
const updateUserRating = async (userId, newRating) => {
    const user = await User.findById(userId);
    if (!user) return;
    const prev = user.rating || 0;
    const count = user.reviewsCount || 0;
    user.rating = count === 0 ? newRating : parseFloat(((prev * count + newRating) / (count + 1)).toFixed(2));
    user.reviewsCount = count + 1;
    await user.save();
};

// @desc    Create a borrow request
// @route   POST /api/borrow
// @access  Private
const createBorrowRequest = async (req, res) => {
    try {
        const { resourceId, startDate, endDate } = req.body;

        const resource = await Resource.findById(resourceId);
        if (!resource) return res.status(404).json({ message: 'Resource not found' });

        if (!resource.isAvailable) {
            return res.status(400).json({ message: 'Resource is currently not available' });
        }

        if (resource.isPaused) {
            return res.status(400).json({ message: 'The owner has temporarily paused sharing for this resource' });
        }

        // Double-booking guard
        const overlapping = await BorrowRequest.findOne({
            resourceId,
            status: 'approved',
            startDate: { $lte: endDate },
            endDate: { $gte: startDate }
        });
        if (overlapping) {
            return res.status(400).json({ message: 'Resource is already booked for these dates' });
        }

        const borrowRequest = await BorrowRequest.create({
            resourceId,
            borrowerId: req.user._id,
            ownerId: resource.ownerId,
            startDate,
            endDate
        });

        await Notification.create({
            userId: resource.ownerId,
            type: 'borrowRequest',
            message: `${req.user.name} has requested to borrow "${resource.title}".`
        });

        res.status(201).json(borrowRequest);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get current user's borrow requests (both sides)
// @route   GET /api/borrow/my-requests
// @access  Private
const getMyRequests = async (req, res) => {
    try {
        const asBorrower = await BorrowRequest.find({ borrowerId: req.user._id })
            .populate('resourceId', 'title images category condition isAvailable')
            .populate('ownerId', 'name rating trustPoints')
            .sort({ createdAt: -1 });

        const asOwner = await BorrowRequest.find({ ownerId: req.user._id })
            .populate('resourceId', 'title images category condition')
            .populate('borrowerId', 'name rating trustPoints')
            .sort({ createdAt: -1 });

        res.json({ asBorrower, asOwner });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Approve or Reject a borrow request (owner action)
// @route   PUT /api/borrow/:id/status
// @access  Private
const updateRequestStatus = async (req, res) => {
    try {
        const { status } = req.body; // 'approved' or 'rejected'
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Use approved or rejected' });
        }

        const borrowRequest = await BorrowRequest.findById(req.params.id);
        if (!borrowRequest) return res.status(404).json({ message: 'Request not found' });

        if (borrowRequest.ownerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        borrowRequest.status = status;
        await borrowRequest.save();

        const resource = await Resource.findById(borrowRequest.resourceId);

        if (status === 'approved') {
            resource.isAvailable = false;
            resource.currentBorrowId = borrowRequest._id;
            await resource.save();

            await Notification.create({
                userId: borrowRequest.borrowerId,
                type: 'requestApproved',
                message: `Your request to borrow "${resource.title}" was approved! You can pick it up on ${new Date(borrowRequest.startDate).toLocaleDateString()}.`
            });
        } else if (status === 'rejected') {
            await Notification.create({
                userId: borrowRequest.borrowerId,
                type: 'borrowRequest',
                message: `Your request to borrow "${resource.title}" was declined by the owner.`
            });
        }

        // Return the fully populated request
        const populated = await BorrowRequest.findById(borrowRequest._id)
            .populate('resourceId', 'title images category')
            .populate('borrowerId', 'name rating trustPoints')
            .populate('ownerId', 'name rating trustPoints');

        res.json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Borrower returns a resource (with condition, feedback, rating for lender)
// @route   POST /api/borrow/:id/return
// @access  Private (borrower only)
const returnResource = async (req, res) => {
    try {
        const { returnCondition, borrowerFeedback, borrowerRating } = req.body;

        if (!returnCondition || !['excellent', 'good', 'damaged'].includes(returnCondition)) {
            return res.status(400).json({ message: 'returnCondition must be excellent, good, or damaged' });
        }

        const borrowRequest = await BorrowRequest.findById(req.params.id);
        if (!borrowRequest) return res.status(404).json({ message: 'Borrow request not found' });

        if (borrowRequest.borrowerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized — you are not the borrower' });
        }

        if (borrowRequest.status !== 'approved') {
            return res.status(400).json({ message: 'Only approved requests can be returned' });
        }

        // ── Update borrow request ─────────────────
        borrowRequest.status = 'returned';
        borrowRequest.returnCondition = returnCondition;
        borrowRequest.borrowerFeedback = borrowerFeedback || null;
        borrowRequest.borrowerRating = borrowerRating || null;
        borrowRequest.returnedAt = new Date();
        await borrowRequest.save();

        // ── Free up the resource ──────────────────
        const resource = await Resource.findById(borrowRequest.resourceId);
        resource.isAvailable = true;
        resource.currentBorrowId = null;
        await resource.save();

        // ── Trust score adjustment for borrower ──
        const trustDelta = { excellent: 10, good: 5, damaged: -20 }[returnCondition];
        await adjustTrustScore(borrowRequest.borrowerId, trustDelta);

        // ── If borrower also rated the lender, update lender rating ──
        if (borrowerRating) {
            await updateUserRating(borrowRequest.ownerId, borrowerRating);
            // Lender trust boost from good rating
            if (borrowerRating >= 4) await adjustTrustScore(borrowRequest.ownerId, 5);
            else if (borrowerRating <= 2) await adjustTrustScore(borrowRequest.ownerId, -5);
        }

        // ── Notify lender ─────────────────────────
        const conditionLabel = { excellent: '✅ Excellent', good: '👍 Good', damaged: '⚠️ Damaged' }[returnCondition];
        await Notification.create({
            userId: borrowRequest.ownerId,
            type: 'itemReturned',
            message: `"${resource.title}" has been returned in ${conditionLabel} condition. Please rate the borrower!`
        });

        const populated = await BorrowRequest.findById(borrowRequest._id)
            .populate('resourceId', 'title images category')
            .populate('borrowerId', 'name rating trustPoints')
            .populate('ownerId', 'name rating trustPoints');

        res.json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Lender rates the borrower after item is returned
// @route   POST /api/borrow/:id/lender-review
// @access  Private (owner only)
const lenderReview = async (req, res) => {
    try {
        const { lenderRating, lenderFeedback } = req.body;

        if (!lenderRating || lenderRating < 1 || lenderRating > 5) {
            return res.status(400).json({ message: 'Rating must be between 1 and 5' });
        }

        const borrowRequest = await BorrowRequest.findById(req.params.id);
        if (!borrowRequest) return res.status(404).json({ message: 'Borrow request not found' });

        if (borrowRequest.ownerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized — you are not the resource owner' });
        }

        if (borrowRequest.status !== 'returned') {
            return res.status(400).json({ message: 'Item must be returned before leaving a review' });
        }

        if (borrowRequest.lenderReviewedAt) {
            return res.status(400).json({ message: 'You have already reviewed this borrower' });
        }

        // ── Store lender review ────────────────────
        borrowRequest.lenderRating = lenderRating;
        borrowRequest.lenderFeedback = lenderFeedback || null;
        borrowRequest.lenderReviewedAt = new Date();
        await borrowRequest.save();

        // ── Update borrower trust score and rating from lender rating ──
        await updateUserRating(borrowRequest.borrowerId, lenderRating);
        if (lenderRating >= 4) await adjustTrustScore(borrowRequest.borrowerId, 5);
        else if (lenderRating <= 2) await adjustTrustScore(borrowRequest.borrowerId, -10);

        // ── Notify borrower ───────────────────────
        const resource = await Resource.findById(borrowRequest.resourceId);
        await Notification.create({
            userId: borrowRequest.borrowerId,
            type: 'reviewRequested',
            message: `The owner of "${resource.title}" rated your borrowing experience ${lenderRating}/5 ⭐`
        });

        const populated = await BorrowRequest.findById(borrowRequest._id)
            .populate('resourceId', 'title images category')
            .populate('borrowerId', 'name rating trustPoints')
            .populate('ownerId', 'name rating trustPoints');

        res.json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createBorrowRequest,
    getMyRequests,
    updateRequestStatus,
    returnResource,
    lenderReview
};
