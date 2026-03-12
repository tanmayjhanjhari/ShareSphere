const Resource = require('../models/Resource');

// @desc    Get all resources (with optional geospatial query)
// @route   GET /api/resources
// @access  Public
const getResources = async (req, res) => {
    try {
        const { lng, lat, distance, category } = req.query;
        let query = {}; // No isAvailable filter — show ALL resources (borrowed ones too)

        if (category && category !== 'All') {
            query.category = category;
        }

        if (lng && lat && distance) {
            query.location = {
                $near: {
                    $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
                    $maxDistance: parseInt(distance)
                }
            };
        }

        const resources = await Resource.find(query)
            .populate('ownerId', 'name rating trustPoints')
            .populate({
                path: 'currentBorrowId',
                select: 'borrowerId startDate endDate returnCondition',
                populate: { path: 'borrowerId', select: 'name' }
            })
            .sort({ createdAt: -1 });

        res.json(resources);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @desc    Create a new resource
// @route   POST /api/resources
// @access  Private
const createResource = async (req, res) => {
    try {
        const { title, description, category, images, condition, coordinates } = req.body;

        const resource = await Resource.create({
            title,
            description,
            category,
            images,
            ownerId: req.user._id,
            location: {
                type: 'Point',
                coordinates: coordinates || [0, 0] // [lng, lat]
            },
            condition
        });

        res.status(201).json(resource);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user's own resources
// @route   GET /api/resources/my-resources
// @access  Private
const getMyResources = async (req, res) => {
    try {
        // Find all resources owned by the authenticated user
        const resources = await Resource.find({ ownerId: req.user._id }).sort({ createdAt: -1 });
        res.json(resources);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single resource by ID
// @route   GET /api/resources/:id
// @access  Public
const getResourceById = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id)
            .populate('ownerId', 'name rating trustPoints profilePhoto')
            .populate({
                path: 'currentBorrowId',
                select: 'borrowerId startDate endDate status',
                populate: { path: 'borrowerId', select: 'name rating' }
            });

        if (resource) {
            res.json(resource);
        } else {
            res.status(404).json({ message: 'Resource not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a resource
// @route   PUT /api/resources/:id
// @access  Private
const updateResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Verify owner
        if (resource.ownerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to update this resource' });
        }

        const updatedResource = await Resource.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json(updatedResource);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a resource
// @route   DELETE /api/resources/:id
// @access  Private
const deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({ message: 'Resource not found' });
        }

        // Verify owner
        if (resource.ownerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to delete this resource' });
        }

        await Resource.findByIdAndDelete(req.params.id);
        res.json({ message: 'Resource removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Toggle pause/unpause resource sharing (owner only)
// @route   PATCH /api/resources/:id/pause
// @access  Private
const togglePause = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);
        if (!resource) return res.status(404).json({ message: 'Resource not found' });
        if (resource.ownerId.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        resource.isPaused = !resource.isPaused;
        await resource.save();
        res.json({ isPaused: resource.isPaused, message: resource.isPaused ? 'Resource paused' : 'Resource resumed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getResources,
    createResource,
    getMyResources,
    getResourceById,
    updateResource,
    deleteResource,
    togglePause
};
