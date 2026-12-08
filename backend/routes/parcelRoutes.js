const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();
router.use(authGuard);
router.post('/', authorize('customer'), validateParcel, asyncHandler(controller.createParcel));
router.get('/my', authorize('customer'), asyncHandler(controller.listMyParcels));
router.patch('/:id/cancel', authorize('customer'), asyncHandler(controller.cancelParcel));
router.patch('/:id/status', authorize('agent'), asyncHandler(controller.updateParcelStatus));

module.exports = router;
