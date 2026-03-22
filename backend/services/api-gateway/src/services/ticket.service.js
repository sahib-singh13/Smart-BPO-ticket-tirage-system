const Ticket = require("../models/mongo/Ticket");
const { publishNewTicket } = require("./kafka.producer");
const { CacheKeys } = require("@smart-bpo/shared-types");
const { getRedisClient } = require("../db/redis/client");

const CACHE_TTL_SECONDS = 15;

async function createTicket({ userId, customerName, description }) {
  const ticket = await Ticket.create({
    userId,
    customerName,
    description
  });

  await publishNewTicket({
    ticketId: String(ticket._id),
    userId,
    description,
    customerName
  });

  return ticket;
}

async function listTickets() {
  const client = await getRedisClient();
  const cached = await client.get(CacheKeys.TICKETS_ALL);
  if (cached) {
    return JSON.parse(cached);
  }

  const tickets = await Ticket.aggregate([
    { $addFields: { sortScore: { $ifNull: ["$sentimentScore", -1] } } },
    { $sort: { sortScore: -1, createdAt: -1 } },
    { $addFields: { id: { $toString: "$_id" } } },
    { $project: { sortScore: 0, _id: 0 } }
  ]);

  await client.set(CacheKeys.TICKETS_ALL, JSON.stringify(tickets), {
    EX: CACHE_TTL_SECONDS
  });

  return tickets;
}

module.exports = {
  createTicket,
  listTickets
};
