const Roles = Object.freeze({
  CUSTOMER: "customer",
  AGENT: "agent"
});

const TicketStatus = Object.freeze({
  PENDING: "Pending",
  OPEN: "Open",
  RESOLVED: "Resolved"
});

const TicketCategory = Object.freeze({
  BILLING: "Billing",
  TECHNICAL: "Technical",
  GENERAL: "General"
});

const CacheKeys = Object.freeze({
  TICKETS_ALL: "tickets:all"
});

const KafkaTopics = Object.freeze({
  NEW_TICKET: "new-ticket"
});

module.exports = {
  Roles,
  TicketStatus,
  TicketCategory,
  CacheKeys,
  KafkaTopics
};
