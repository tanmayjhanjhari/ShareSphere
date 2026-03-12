const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    images: [{ type: String }],
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    availabilitySchedule: { type: String, default: 'Flexible' },
    condition: { type: String, required: true },
    rating: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    isPaused: { type: Boolean, default: false }, // Owner temporarily paused sharing
    currentBorrowId: { type: mongoose.Schema.Types.ObjectId, ref: 'BorrowRequest', default: null }
}, { timestamps: true });

resourceSchema.index({ location: '2dsphere' });
resourceSchema.index({ category: 1 });
resourceSchema.index({ rating: -1 });

module.exports = mongoose.model('Resource', resourceSchema);
