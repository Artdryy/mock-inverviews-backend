const express = require('express');
const router = express.Router();

const { generateMatches, getMyMatch } = require('../controllers/matchController');
const { protect, admin } = require('../middlewares/authMiddleware');

// @route   POST /api/matches/session/:id/shuffle
router.post('/session/:id/shuffle', protect, admin, generateMatches);

// @route   GET /api/matches/session/:id/my-match
router.get('/session/:id/my-match', protect, getMyMatch);

module.exports = router;