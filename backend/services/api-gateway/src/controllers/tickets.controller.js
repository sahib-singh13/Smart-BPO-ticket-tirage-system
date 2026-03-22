const ticketService = require("../services/ticket.service");

async function createTicket(req, res, next) {
  try {
    const { description, customerName } = req.body;
    if (!customerName || !description) {
      return res
        .status(400)
        .json({ message: "Customer name and description are required" });
    }

    const ticket = await ticketService.createTicket({
      userId: req.user.id,
      customerName,
      description
    });

    return res.status(201).json({
      id: String(ticket._id),
      status: ticket.status
    });
  } catch (err) {
    return next(err);
  }
}

async function listTickets(req, res, next) {
  try {
    const tickets = await ticketService.listTickets();
    return res.status(200).json(tickets);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createTicket,
  listTickets
};
