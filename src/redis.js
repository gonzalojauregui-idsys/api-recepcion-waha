const { createClient } = require('redis');

const redis = createClient({
    url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
    disableOfflineQueue: true,
});

redis.on('error', (error) => {
    console.error('Error de Redis:', error.message);
});

module.exports = redis;