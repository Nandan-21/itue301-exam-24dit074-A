const Hub = require('../models/Hub');
const { cache, CACHE_KEYS } = require('../config/cache');

const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = cache.get(CACHE_KEYS.HUBS_ALL);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean();
    cache.set(CACHE_KEYS.HUBS_ALL, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
};

const toggleHubOperational = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate cached hub list after successful update
    cache.del(CACHE_KEYS.HUBS_ALL);

    return res.status(200).json({
      success: true,
      message: `Hub '${hub.name}' is now ${hub.isOperational ? 'operational' : 'non-operational'}`,
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getHubs, toggleHubOperational };
