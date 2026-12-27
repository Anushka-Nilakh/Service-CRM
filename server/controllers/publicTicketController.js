const Ticket = require("../models/Ticket");
const {
  notifyN8nTicketCreated,
} = require("../utils/automation");

const submitCustomerQuery = async (req, res) => {
  try {
    const { name, email, phone, subject, description } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: "Name, email, subject and description are required.",
      });
    }

    // Basic email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (
      name.trim().length > 100 ||
      email.trim().length > 254 ||
      (phone && phone.trim().length > 20) ||
      subject.trim().length > 150 ||
      description.trim().length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "One or more fields exceed the allowed length.",
      });
    }

    const ticket = await Ticket.create({
      requesterName: name.trim(),
      requesterEmail: email.trim().toLowerCase(),
      requesterPhone: phone ? phone.trim() : "",
      subject: subject.trim(),
      description: description.trim(),
      priority: "Medium",
      status: "Open",
      category: "Other",
      customer: null,
      createdBy: null,
    });

    notifyN8nTicketCreated(ticket, "public_form").catch((error) => {
  console.error("Ticket automation error:", error.message);
});

    return res.status(201).json({
      success: true,
      message: "Your query has been submitted successfully!",
      ticketId: ticket._id,
    });
  } catch (error) {
    console.error("Customer query submission error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your query. Please try again.",
    });
  }
};

module.exports = { submitCustomerQuery };