const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
router.get('/', asyncHandler(controller.listHubs));
router.patch('/:id', authGuard, authorize('agent'), asyncHandler(controller.updateHub));

module.exports = router;
