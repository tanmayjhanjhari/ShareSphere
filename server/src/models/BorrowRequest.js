const mongoose = require('mongoose');

const borrowRequestSchema = new mongoose.Schema({
    resourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
    borrowerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'returned'],
        default: 'pending'
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },

    // Return details (filled when borrower returns the item)
    returnCondition: { type: String, enum: ['excellent', 'good', 'damaged'], default: null },
    borrowerFeedback: { type: String, default: null },   // borrower's experience
    borrowerRating: { type: Number, min: 1, max: 5, default: null }, // borrower rates lender
    returnedAt: { type: Date, default: null },

    // Lender review of borrower (filled after return)
    lenderFeedback: { type: String, default: null },
    lenderRating: { type: Number, min: 1, max: 5, default: null }, // lender rates borrower
    lenderReviewedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('BorrowRequest', borrowRequestSchema);
