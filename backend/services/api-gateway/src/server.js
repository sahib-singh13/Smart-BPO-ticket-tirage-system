const app = require("./app");
const config = require("./config");
const logger = require("@smart-bpo/logger");
const { connectMongo } = require("./db/mongo/connection");
const { getRedisClient } = require("./db/redis/client");
const { getProducer } = require("./services/kafka.producer");

async function start() {
  await connectMongo();
  await getRedisClient();
  await getProducer();

  app.listen(config.port, () => {
    logger.info(`API Gateway listening on ${config.host}:${config.port}`);
  });
}

start().catch((err) => {
  logger.error({ err }, "Failed to start API Gateway");
  process.exit(1);
});
