
const notifyN8nTicketCreated = async (ticket, source) => {
  const webhookUrl = process.env.N8N_TICKET_WEBHOOK_URL;

  if (!webhookUrl) {
    console.warn("n8n webhook URL is not configured.");
    return;
  }

  const payload = {
    event: "ticket.created",
    source,
    ticket: {
      id: String(ticket._id),
      subject: ticket.subject,
      description: ticket.description,
      requesterName: ticket.requesterName,
      requesterEmail: ticket.requesterEmail,
      requesterPhone: ticket.requesterPhone || "",
      priority: ticket.priority,
      category: ticket.category,
      status: ticket.status,
      createdAt: ticket.createdAt,
    },
  };

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error("n8n webhook returned:", response.status);
      return;
    }

    console.log("Ticket-created event sent to n8n.");
  } catch (error) {
    console.error("Could not notify n8n:", error.message);
  }
};

module.exports = { notifyN8nTicketCreated };
