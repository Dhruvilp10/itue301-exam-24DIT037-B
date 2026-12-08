const crypto = require('node:crypto');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

async function createParcel({ customerId, originHubId, destinationCity, weightKg, serviceType }) {
  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    const error = new Error('Origin hub does not exist or is not operational');
    error.status = 400;
    throw error;
  }

  const baseCharge = 50 + 20 * weightKg;
  const charge = Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge);

  return Parcel.create({
    trackingId: `SP${Date.now()}${crypto.randomInt(1000, 10000)}`,
    customerId,
    originHubId,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType: serviceType ?? 'standard',
    charge,
    status: 'booked',
  });
}

async function listCustomerParcels(customerId) {
  return Parcel.find({ customerId })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');
}

async function cancelParcel(parcelId, customerId) {
  const parcel = await Parcel.findById(parcelId);
  if (!parcel) {
    const error = new Error('Parcel not found');
    error.status = 404;
    throw error;
  }
  if (parcel.customerId.toString() !== customerId) {
    const error = new Error('You can only cancel your own parcels');
    error.status = 403;
    throw error;
  }
  if (parcel.status !== 'booked') {
    const error = new Error('Only booked parcels can be cancelled');
    error.status = 400;
    throw error;
  }

  parcel.status = 'cancelled';
  return parcel.save();
}

async function advanceParcelStatus(parcelId, status) {
  const parcel = await Parcel.findById(parcelId);
  if (!parcel) {
    const error = new Error('Parcel not found');
    error.status = 404;
    throw error;
  }

  const currentIndex = FLOW.indexOf(parcel.status);
  const nextIndex = FLOW.indexOf(status);
  if (currentIndex < 0 || nextIndex !== currentIndex + 1) {
    const error = new Error('Parcel status must advance by exactly one step');
    error.status = 400;
    throw error;
  }

  parcel.status = status;
  return parcel.save();
}

module.exports = { createParcel, listCustomerParcels, cancelParcel, advanceParcelStatus };
