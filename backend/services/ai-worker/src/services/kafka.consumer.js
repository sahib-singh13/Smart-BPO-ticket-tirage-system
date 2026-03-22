const { Kafka } = require("kafkajs");
const config = require("../config");
const logger = require("@smart-bpo/logger");

let consumer;

async function startConsumer(handler) {
  if (consumer) {
    return consumer;
  }

  const kafka = new Kafka({
    clientId: config.kafka.clientId,
    brokers: config.kafka.brokers
  });

  consumer = kafka.consumer({ groupId: "ai-worker" });
  await consumer.connect();
  await consumer.subscribe({ topic: config.kafka.newTicketTopic, fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const value = message.value ? message.value.toString() : "{}";
        const payload = JSON.parse(value);
        await handler(payload);
      } catch (err) {
        logger.error({ err }, "Failed to process Kafka message");
      }
    }
  });

  logger.info("Kafka consumer running");
  return consumer;
}

module.exports = {
  startConsumer
};
