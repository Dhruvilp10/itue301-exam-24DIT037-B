const Hub = require('../models/Hub');
const cache = require('../config/cache');

const HUBS_CACHE_KEY = 'hubs:all';

async function listHubs(req, res) {
  const cachedHubs = cache.get(HUBS_CACHE_KEY);
  if (cachedHubs) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, data: { hubs: cachedHubs } });
  }

  const hubs = await Hub.find().sort({ name: 1 });
  cache.set(HUBS_CACHE_KEY, hubs);
  res.set('X-Cache', 'MISS');
  return res.status(200).json({ success: true, data: { hubs } });
}

async function updateHub(req, res) {
  if (typeof req.body?.isOperational !== 'boolean') {
    return res.status(400).json({ success: false, message: 'isOperational must be a boolean' });
  }

  const hub = await Hub.findByIdAndUpdate(
    req.params.id,
    { isOperational: req.body.isOperational },
    { new: true, runValidators: true },
  );
  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found' });
  }

  cache.del(HUBS_CACHE_KEY);
  return res.status(200).json({ success: true, data: { hub } });
}

module.exports = { listHubs, updateHub };
