const express = require("express");
const controller = require("../controllers/tickets.controller");
const { requireAuth } = require("../middlewares/auth.middleware");
const { requireRole } = require("../middlewares/role.middleware");
const { Roles } = require("@smart-bpo/shared-types");

const router = express.Router();

router.post("/", requireAuth, requireRole(Roles.CUSTOMER), controller.createTicket);
router.get("/", requireAuth, requireRole(Roles.AGENT), controller.listTickets);

module.exports = router;
