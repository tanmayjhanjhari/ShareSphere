const Review = require('../models/Review');
const User = require('../models/User');
const Resource = require('../models/Resource');

// @desc    Create a new review
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
    try {
        const { targetUserId, resourceId, rating, comment, onTime, undamaged } = req.body;

        const review = await Review.create({
            reviewerId: req.user._id,
            targetUserId,
            resourceId,
            rating,
            comment
        });

        // Update target user's average rating
        const reviews = await Review.find({ targetUserId });
        const totalRating = reviews.reduce((acc, curr) => acc + curr.rating, 0);
        const averageRating = totalRating / reviews.length;

        // Calculate trust points change
        let trustPointsChange = 0;
        if (onTime !== undefined && undamaged !== undefined) {
            if (onTime) trustPointsChange += 2; else trustPointsChange -= 5;
            if (undamaged) trustPointsChange += 3; else trustPointsChange -= 10;
        } else {
            // Basic rating based trust points
            if (rating >= 4) trustPointsChange += 2;
            else if (rating <= 2) trustPointsChange -= 5;
        }

        const targetUser = await User.findById(targetUserId);
        if (targetUser) {
            targetUser.trustPoints = (targetUser.trustPoints || 100) + trustPointsChange;
            targetUser.rating = averageRating;
            targetUser.reviewsCount = reviews.length;
            await targetUser.save();
        }

        res.status(201).json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user reviews
// @route   GET /api/reviews/:userId
// @access  Public
const getUserReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ targetUserId: req.params.userId })
            .populate('reviewerId', 'name profilePhoto')
            .populate('resourceId', 'title');
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createReview, getUserReviews };
