const mongoose = require("mongoose");
const { TicketStatus } = require("@smart-bpo/shared-types");

const TicketSchema = new mongoose.Schema(
  {
    userId: { type: Number, required: true },
    customerName: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: Object.values(TicketStatus),
      default: TicketStatus.PENDING
    },
    sentimentScore: { type: Number, default: null },
    category: { type: String, default: null }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Ticket", TicketSchema);
