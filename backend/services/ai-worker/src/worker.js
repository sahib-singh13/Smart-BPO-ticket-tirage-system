const app = require("./app");
const config = require("./config");
const logger = require("@smart-bpo/logger");
const { connectMongo } = require("./db/mongo/connection");
const { getRedisClient } = require("./db/redis/client");
const { startConsumer } = require("./services/kafka.consumer");
const { analyzeText } = require("./services/ai.service");
const { updateTicketAnalysis } = require("./services/ticket.service");
const { invalidateTicketCache } = require("./services/cache.service");

async function handleTicket(payload) {
  if (!payload.ticketId || !payload.description) {
    logger.warn({ payload }, "Invalid ticket payload");
    return;
  }

  logger.info(
    { ticketId: payload.ticketId },
    "Processing ticket from Kafka"
  );

  const analysis = await analyzeText(payload.description);
  await updateTicketAnalysis({
    ticketId: payload.ticketId,
    sentiment: analysis.severity,
    category: analysis.category
  });
  await invalidateTicketCache();

  logger.info(
    {
      ticketId: payload.ticketId,
      category: analysis.category,
      severity: analysis.severity
    },
    "Ticket analysis stored"
  );
}

async function start() {
  await connectMongo();
  await getRedisClient();
  await startConsumer(handleTicket);

  app.listen(config.port, () => {
    logger.info(`AI Worker listening on ${config.port}`);
  });
}

start().catch((err) => {
  logger.error({ err }, "Failed to start AI worker");
  process.exit(1);
});
