const Ticket = require("../models/mongo/Ticket");
const { TicketStatus } = require("@smart-bpo/shared-types");

async function updateTicketAnalysis({ ticketId, sentiment, category }) {
  const ticket = await Ticket.findByIdAndUpdate(
    ticketId,
    {
      sentimentScore: sentiment,
      category,
      status: TicketStatus.OPEN
    },
    { new: true }
  );

  return ticket;
}

module.exports = {
  updateTicketAnalysis
};
