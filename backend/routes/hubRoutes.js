const express = require('express');
const router = express.Router();
const { getAllHubs, toggleHubStatus } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

// GET /api/v1/hubs - Get all hubs (public)
router.get('/', getAllHubs);

// PATCH /api/v1/hubs/:id - Toggle hub status (agent only)
router.patch('/:id', authGuard, authorize('agent'), toggleHubStatus);

module.exports = router;
