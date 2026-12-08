const Customer = require('../models/Customer');
const parcelService = require('../services/parcelService');
const parcelEvents = require('../events/parcelEvents');

async function createParcel(req, res) {
  const customer = await Customer.findById(req.user.id).select('email');
  if (!customer) {
    const error = new Error('Customer account no longer exists');
    error.status = 404;
    throw error;
  }

  const parcel = await parcelService.createParcel({
    customerId: req.user.id,
    originHubId: req.body.originHubId,
    destinationCity: req.body.destinationCity,
    weightKg: req.body.weightKg,
    serviceType: req.body.serviceType,
  });

  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    customerEmail: customer.email,
  });
  return res.status(201).json({ success: true, data: { parcel } });
}

async function listMyParcels(req, res) {
  const parcels = await parcelService.listCustomerParcels(req.user.id);
  return res.status(200).json({ success: true, data: { parcels } });
}

async function cancelParcel(req, res) {
  const parcel = await parcelService.cancelParcel(req.params.id, req.user.id);
  return res.status(200).json({ success: true, data: { parcel } });
}

async function updateParcelStatus(req, res) {
  const parcel = await parcelService.advanceParcelStatus(req.params.id, req.body?.status);
  return res.status(200).json({ success: true, data: { parcel } });
}

module.exports = { createParcel, listMyParcels, cancelParcel, updateParcelStatus };
