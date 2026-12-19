const Ticket = require("../models/Ticket");

const getDashboardStats = async (req, res) => {
  try {
    // Include tickets created by this CRM user and public customer submissions.
    const filter = {
      $or: [
        { createdBy: req.user.id },
        { createdBy: null },
      ],
    };

    const [
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      urgentTickets,
      recentTickets,
    ] = await Promise.all([
      Ticket.countDocuments(filter),
      Ticket.countDocuments({ ...filter, status: "Open" }),
      Ticket.countDocuments({ ...filter, status: "In Progress" }),
      Ticket.countDocuments({ ...filter, status: "Resolved" }),
      Ticket.countDocuments({ ...filter, priority: "Urgent" }),

      Ticket.find(filter)
        .populate("customer", "name email")
        .populate("assignedTo", "name")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        urgentTickets,
      },
      recentTickets,
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics",
    });
  }
};

module.exports = { getDashboardStats };