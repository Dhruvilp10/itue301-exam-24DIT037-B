module.exports = function validateParcel(req, res, next) {
  const body = req.body ?? {};
  const { destinationCity, weightKg, serviceType } = body;
  const errors = [];

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    errors.push('destinationCity must be a non-empty string');
  }
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    errors.push('weightKg must be a number');
  } else if (weightKg < 0.1 || weightKg > 30) {
    errors.push('weightKg must be between 0.1 and 30');
  }
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    errors.push('serviceType must be standard or express');
  }
  if (typeof body.originHubId !== 'string' || body.originHubId.trim().length === 0) {
    errors.push('originHubId is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Invalid parcel request', errors });
  }

  return next();
};
