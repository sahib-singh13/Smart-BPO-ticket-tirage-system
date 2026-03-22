const dotenv = require("dotenv");
const { requireEnv } = require("@smart-bpo/config");

dotenv.config();

const config = {
  env: process.env.NODE_ENV || "development",
  port: parseInt(process.env.API_GATEWAY_PORT || "3001", 10),
  host: process.env.API_GATEWAY_HOST || "localhost",
  jwtAccessSecret: requireEnv("JWT_ACCESS_SECRET"),
  jwtAccessTtl: process.env.JWT_ACCESS_TTL || "15m",
  refreshTokenTtlDays: parseInt(process.env.REFRESH_TOKEN_TTL_DAYS || "30", 10),
  mongoUri: requireEnv("MONGO_URI"),
  redisUrl: requireEnv("REDIS_URL"),
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || "").split(",").filter(Boolean),
    clientId: process.env.KAFKA_CLIENT_ID || "smart-bpo",
    newTicketTopic: process.env.KAFKA_NEW_TICKET_TOPIC || "new-ticket"
  }
};

if (config.kafka.brokers.length === 0) {
  throw new Error("KAFKA_BROKERS must be set");
}

module.exports = config;
