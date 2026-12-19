const Ticket = require("../models/Ticket");
const Customer = require("../models/Customer");
const mongoose = require("mongoose");

// CREATE TICKET
const createTicket = async (req, res) => {
  try {
    const {
      subject,
      description,
      customer,
      priority,
      category,
    } = req.body;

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
      priority,
      category,
      createdBy: req.user.id,
    });

    res.status(201).json({
      message: "Ticket created successfully",
      ticket,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create ticket",
      error: error.message,
    });
  }
};

// GET ALL TICKETS
const getTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({
      createdBy: req.user.id,
    })
      .populate("customer", "name email phone company")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: tickets.length,
      tickets,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tickets",
      error: error.message,
    });
  }
};

// GET SINGLE TICKET
const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    const ticket = await Ticket.findOne({
      _id: id,
      createdBy: req.user.id,
    })
      .populate("customer", "name email phone company")
      .populate("assignedTo", "name email");

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    res.status(200).json({ ticket });
  } catch (error) {
    res.status(500).json({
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

    const allowedFields = [
      "subject",
      "description",
      "priority",
      "status",
      "category",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const ticket = await Ticket.findOneAndUpdate(
      {
        _id: id,
        createdBy: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customer", "name email")
      .populate("assignedTo", "name email");

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    res.status(200).json({
      message: "Ticket updated successfully",
      ticket,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update ticket",
      error: error.message,
    });
  }
};

// DELETE TICKET
const deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid ticket ID",
      });
    }

    const ticket = await Ticket.findOneAndDelete({
      _id: id,
      createdBy: req.user.id,
    });

    if (!ticket) {
      return res.status(404).json({
        message: "Ticket not found",
      });
    }

    res.status(200).json({
      message: "Ticket deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete ticket",
      error: error.message,
    });
  }
};

module.exports = {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
};