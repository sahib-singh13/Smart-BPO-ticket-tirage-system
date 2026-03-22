const { createClient } = require("redis");
const config = require("../../config");
const logger = require("@smart-bpo/logger");

let client;

async function getRedisClient() {
  if (client) {
    return client;
  }
  client = createClient({ url: config.redisUrl });

  client.on("error", (err) => {
    logger.error({ err }, "Redis error");
  });

  await client.connect();
  return client;
}

module.exports = {
  getRedisClient
};
