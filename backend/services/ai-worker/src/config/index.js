const dotenv = require("dotenv");
const { requireEnv } = require("@smart-bpo/config");

dotenv.config();

const config = {
  env: process.env.NODE_ENV || "development",
  port: parseInt(process.env.AI_WORKER_PORT || "4001", 10),
  mongoUri: requireEnv("MONGO_URI"),
  redisUrl: requireEnv("REDIS_URL"),
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || "").split(",").filter(Boolean),
    clientId: process.env.KAFKA_CLIENT_ID || "smart-bpo",
    newTicketTopic: process.env.KAFKA_NEW_TICKET_TOPIC || "new-ticket"
  },
  ai: {
    provider: (process.env.AI_PROVIDER || "gemini").toLowerCase(),
    apiKey: process.env.GEMINI_API_KEY || "",
    model: process.env.GEMINI_MODEL || "gemini-3-flash-preview"
  }
};

if (config.kafka.brokers.length === 0) {
  throw new Error("KAFKA_BROKERS must be set");
}

module.exports = config;
