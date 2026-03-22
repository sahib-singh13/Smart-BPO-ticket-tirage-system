const { Kafka } = require("kafkajs");
const config = require("../config");
const logger = require("@smart-bpo/logger");

let producer;

async function getProducer() {
  if (producer) {
    return producer;
  }
  const kafka = new Kafka({
    clientId: config.kafka.clientId,
    brokers: config.kafka.brokers
  });
  producer = kafka.producer();
  await producer.connect();
  logger.info("Kafka producer connected");
  return producer;
}

async function publishNewTicket(payload) {
  const client = await getProducer();
  await client.send({
    topic: config.kafka.newTicketTopic,
    messages: [
      {
        key: String(payload.ticketId),
        value: JSON.stringify(payload)
      }
    ]
  });
}

module.exports = {
  getProducer,
  publishNewTicket
};
