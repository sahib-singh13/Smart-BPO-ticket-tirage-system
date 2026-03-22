const { CacheKeys } = require("@smart-bpo/shared-types");
const { getRedisClient } = require("../db/redis/client");

async function invalidateTicketCache() {
  const client = await getRedisClient();
  await client.del(CacheKeys.TICKETS_ALL);
}

module.exports = {
  invalidateTicketCache
};
