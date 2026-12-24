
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
} = require("../controllers/ticketController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.use(protect);

router.patch(
  "/:id/assign",
  authorizeRoles("admin"),
  assignTicket
);

// Only Admin can create tickets
router.post("/", authorizeRoles("admin"), createTicket);

// Admin and Agent can view tickets
// router.get("/", authorizeRoles("admin", "agent"), getTickets);
router.get("/agents", authorizeRoles("admin"), getAgents);
router.get("/:id", authorizeRoles("admin", "agent"), getTicketById);

// Admin and Agent can update tickets (controller applies field-level permissions)
router.put("/:id", authorizeRoles("admin", "agent"), updateTicket);

// Only Admin can delete tickets
router.delete("/:id", authorizeRoles("admin"), deleteTicket);

module.exports = router;
