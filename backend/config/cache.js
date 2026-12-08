const NodeCache = require('node-cache');

// TTL = 60 seconds as required by Task 5(a)
const cache = new NodeCache({ stdTTL: 60, checkperiod: 15 });

const CACHE_KEYS = {
  HUBS_ALL: 'hubs:all',
};

module.exports = { cache, CACHE_KEYS };
