
const Ticket = require("../models/Ticket");
const Customer = require("../models/Customer");
const User = require("../models/User");
const mongoose = require("mongoose");
const {
  notifyN8nTicketCreated,
} = require("../utils/automation");

// CREATE TICKET - ADMIN ONLY
const createTicket = async (req, res) => {
  try {
    const { subject, description, customer, priority, category } = req.body;

    if (!subject || !description || !customer) {
      return res.status(400).json({
        message: "Subject, description and customer are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(customer)) {
      return res.status(400).json({
        message: "Invalid customer ID",
      });
    }

    const existingCustomer = await Customer.findOne({
      _id: customer,
      createdBy: req.user.id,
    });

    if (!existingCustomer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    const ticket = await Ticket.create({
      subject,
      description,
      customer,
      requesterName: existingCustomer.name,
      requesterEmail: existingCustomer.email,
      requesterPhone: existingCustomer.phone,
      priority,
      category,
      createdBy: req.user.id,
    });

    notifyN8nTicketCreated(ticket, "admin").catch((error) => {
  console.error("Ticket automation error:", error.message);
});

    return res.status(201).json({
      message: "Ticket created successfully",
      ticket,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create ticket",
      error: error.message,
    });
  }
};

// GET TICKETS - ROLE-BASED ACCESS
const getTickets = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "agent") {
      filter = { assignedTo: req.user._id };
    } 
    else if (req.user.role === "customer") {
      filter = {
        requesterEmail: req.user.email.toLowerCase(),
      };
    }

    const tickets = await Ticket.find(filter)
      .populate("customer", "name email phone company")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: tickets.length,
      tickets,
    });

  } catch (error) {
    console.error("Get tickets error:", error);

    return res.status(500).json({
      message: "Failed to fetch tickets",
      error: error.message,
    });
  }
};

// GET SINGLE TICKET - ROLE-BASED ACCESS
const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    let filter = { _id: id };

    if (req.user.role === "agent") {
      filter.assignedTo = req.user._id;
    } 
    else if (req.user.role === "customer") {
      filter.requesterEmail = req.user.email.toLowerCase();
    }

    const ticket = await Ticket.findOne(filter)
      .populate("customer", "name email phone company")
      .populate("assignedTo", "name email");

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found or you are not authorized to access it.",
      });
    }

    return res.status(200).json({ ticket });

  } catch (error) {
    console.error("Get single ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch ticket",
      error: error.message,
    });
  }
};

// UPDATE TICKET
const updateTicket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    const ticketFilter = { _id: id };

    // Agents can update only tickets assigned to them
    if (req.user.role === "agent") {
      ticketFilter.assignedTo = req.user._id;
    }

    const ticket = await Ticket.findOne(ticketFilter);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found or not assigned to you",
      });
    }

    let allowedFields;

    if (req.user.role === "admin") {
      allowedFields = [
        "subject",
        "description",
        "priority",
        "status",
        "category",
      ];
    } else {
      // Agents can only change ticket status
      allowedFields = ["status"];
    }

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        ticket[field] = req.body[field];
      }
    });

    await ticket.save();

    await ticket.populate("customer", "name email phone company");
    await ticket.populate("assignedTo", "name email");

    return res.status(200).json({
      message: "Ticket updated successfully",
      ticket,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update ticket",
      error: error.message,
    });
  }
};

// DELETE TICKET - ADMIN ONLY
const deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    const ticket = await Ticket.findByIdAndDelete(id);

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    return res.status(200).json({
      message: "Ticket deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete ticket",
      error: error.message,
    });
  }
};

// ASSIGN TICKET TO AGENT - ADMIN ONLY
const assignTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(agentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid agent ID",
      });
    }

    // Check whether the selected user is an agent
    const agent = await User.findOne({
      _id: agentId,
      role: "agent",
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Agent not found",
      });
    }

    // Find ticket
    const ticket = await Ticket.findById(id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Assign ticket
    ticket.assignedTo = agent._id;

    await ticket.save();

    await ticket.populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      message: "Ticket assigned successfully",
      ticket,
    });
  } catch (error) {
    console.error("Assign ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign ticket",
    });
  }
};

//Automatic ticket assignment based on workload
const autoAssignTicket = async (req, res) => {
  try {
    const { ticketId } = req.body;

    // Validate ticket ID
    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    // Find ticket
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found",
      });
    }

    // Do not reassign resolved tickets
    if (ticket.status === "Resolved") {
      return res.status(400).json({
        success: false,
        message: "Cannot assign a resolved ticket",
      });
    }

    // Get all agents
    const agents = await User.find({ role: "agent" }).select(
      "_id name email"
    );

    if (agents.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No agents available",
      });
    }

    // Count active tickets assigned to each agent
    const workload = await Ticket.aggregate([
      {
        $match: {
          assignedTo: { $in: agents.map((agent) => agent._id) },
          status: { $in: ["Open", "In Progress"] },
          _id: { $ne: ticket._id },
        },
      },
      {
        $group: {
          _id: "$assignedTo",
          activeTickets: { $sum: 1 },
        },
      },
    ]);

    // Find agent with the lowest workload
    const workloadMap = new Map(
      workload.map((item) => [
        item._id.toString(),
        item.activeTickets,
      ])
    );

    const selectedAgent = [...agents].sort((a, b) => {
      const aCount = workloadMap.get(a._id.toString()) || 0;
      const bCount = workloadMap.get(b._id.toString()) || 0;

      return aCount - bCount;
    })[0];

    // Assign ticket
    ticket.assignedTo = selectedAgent._id;
    await ticket.save();
    await ticket.populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      message: "Ticket automatically assigned successfully",
      ticket,
    });
  } catch (error) {
    console.error("Auto assignment error:", error);

    return res.status(500).json({
      success: false,
      message: "Automatic assignment failed",
    });
  }
};


// RESOLVE TICKET - ASSIGNED AGENT OR ADMIN
const resolveTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolution } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID",
      });
    }

    if (!resolution || !resolution.trim()) {
      return res.status(400).json({
        success: false,
        message: "Resolution details are required",
      });
    }

    const filter = { _id: id };

    // Agent can resolve only their assigned tickets
    if (req.user.role === "agent") {
      filter.assignedTo = req.user._id;
    }

    const ticket = await Ticket.findOne(filter);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found or not assigned to you",
      });
    }

    if (ticket.status === "Resolved") {
      return res.status(400).json({
        success: false,
        message: "Ticket is already resolved",
      });
    }

    ticket.resolution = resolution.trim();
    ticket.status = "Resolved";
    ticket.resolvedAt = new Date();

    await ticket.save();

    await ticket.populate("customer", "name email phone company");
    await ticket.populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      message: "Ticket resolved successfully",
      ticket,
    });

  } catch (error) {
    console.error("Resolve ticket error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to resolve ticket",
    });
  }
};



// GET ALL AGENTS - ADMIN ONLY
const getAgents = async (req, res) => {
  try {
    const agents = await User.find({ role: "agent" })
      .select("name email")
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      agents,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch agents",
    });
  }
};
const updateAITicketAnalysis = async (req, res) => {
  try {
    const secret = req.headers["x-n8n-secret"];

    if (secret !== process.env.N8N_WEBHOOK_SECRET) {
      return res.status(401).json({
        message: "Unauthorized n8n request"
      });
    }

    const {
      ticketId,
      category,
      priority,
      sentiment,
      summary,
      suggestedReply
    } = req.body;

    const ticket = await Ticket.findByIdAndUpdate(
      ticketId,
      {
        category,
        priority,
        sentiment,
        summary,
        suggestedReply
      },
      { new: true, runValidators: true }
    );

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found"
      });
    }

    res.status(200).json({
      message: "AI analysis saved successfully",
      ticket
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};



module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  assignTicket,
  getAgents,
  updateAITicketAnalysis,
  autoAssignTicket,
  resolveTicket,
};
