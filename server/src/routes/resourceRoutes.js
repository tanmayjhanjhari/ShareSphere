const express = require('express');
const {
    getResources,
    createResource,
    getMyResources,
    getResourceById,
    updateResource,
    deleteResource,
    togglePause
} = require('../controllers/resourceController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/my-resources')
    .get(protect, getMyResources);

router.route('/')
    .get(getResources)
    .post(protect, createResource);

router.route('/:id')
    .get(getResourceById)
    .put(protect, updateResource)
    .delete(protect, deleteResource);

router.patch('/:id/pause', protect, togglePause);

module.exports = router;
