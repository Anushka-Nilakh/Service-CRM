
const express = require("express");
const router = express.Router();

const {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  assignTicket,
  getAgents,
  updateAITicketAnalysis,
  autoAssignTicket,
} = require("../controllers/ticketController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// n8n AI callback - protected using N8N_WEBHOOK_SECRET
router.post("/ai-analysis", updateAITicketAnalysis);

// All routes below require user authentication
router.use(protect);

router.patch(
  "/:id/assign",
  authorizeRoles("admin"),
  assignTicket
);

router.post(
  "/auto-assign",
  authorizeRoles("admin"),
  autoAssignTicket
);

router.post("/", authorizeRoles("admin"), createTicket);

router.get("/agents", authorizeRoles("admin"), getAgents);

router.get("/:id", authorizeRoles("admin", "agent"), getTicketById);

router.put("/:id", authorizeRoles("admin", "agent"), updateTicket);

router.delete("/:id", authorizeRoles("admin"), deleteTicket);

module.exports = router;
