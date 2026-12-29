import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Ticket,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import API from "../services/api";
import "./AgentDashboard.css";


const AgentDashboard = () => {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingTicket, setUpdatingTicket] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
const [resolution, setResolution] = useState("");
const [resolving, setResolving] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchTickets = async (showRefresh = false) => {
    try {
      setError("");

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await API.get("/tickets");
      setTickets(response.data.tickets || []);
    } catch (err) {
      console.error("Error fetching tickets:", err);
      setError(
        err.response?.data?.message || "Unable to fetch your assigned tickets."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleStatusChange = async (ticketId, status) => {
    try {
      setUpdatingTicket(ticketId);
      setError("");
      setSuccess("");

      await API.put(`/tickets/${ticketId}`, { status });

      setTickets((previousTickets) =>
        previousTickets.map((ticket) =>
          ticket._id === ticketId ? { ...ticket, status } : ticket
        )
      );

      setSuccess("Ticket status updated successfully.");
    } catch (err) {
      console.error("Error updating ticket:", err);
      setError(
        err.response?.data?.message || "Unable to update ticket status."
      );
    } finally {
      setUpdatingTicket(null);
    }
  };


const handleResolveTicket = async () => {
  if (!resolution.trim()) {
    setError("Please enter resolution details.");
    return;
  }

  try {
    setResolving(true);
    setError("");
    setSuccess("");

    const response = await API.patch(
      `/tickets/${selectedTicket._id}/resolve`,
      { resolution }
    );

    setSuccess(response.data.message || "Ticket resolved successfully.");

    setSelectedTicket(null);
    setResolution("");

    await fetchTickets(true);
  } catch (err) {
    console.error("Error resolving ticket:", err);
    setError(
      err.response?.data?.message || "Unable to resolve ticket."
    );
  } finally {
    setResolving(false);
  }
};


  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const openTickets = tickets.filter(
    (ticket) => ticket.status === "Open"
  ).length;

  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  const getPriorityClass = (priority) => {
    return priority?.toLowerCase() || "medium";
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "open";
  };

  return (
    <div className="agent-dashboard">
      <aside className="agent-sidebar">
        <div className="agent-brand">
          <div className="agent-brand-icon">
            <Ticket size={23} />
          </div>
          <span>ServiceFlow</span>
        </div>

        <div className="agent-sidebar-content">
          <p className="agent-menu-heading">WORKSPACE</p>

          <div className="agent-nav-link active">
            <Ticket size={19} />
            <span>My Tickets</span>
          </div>
        </div>

        <button className="agent-logout-btn" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="agent-main">
        <header className="agent-topbar">
          <div>
            <h1>Agent Dashboard</h1>
            <p>Manage and resolve your assigned customer tickets.</p>
          </div>

          <div className="agent-topbar-actions">
            <button
              className="agent-refresh-btn"
              onClick={() => fetchTickets(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "agent-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </header>

        <section className="agent-welcome">
          <div>
            <h2>Welcome, {user.name || "Agent"}!</h2>
            <p>Here is an overview of your assigned tickets.</p>
          </div>
        </section>

        <section className="agent-stats-grid">
          <div className="agent-stat-card">
            <div className="agent-stat-icon total">
              <Ticket size={22} />
            </div>
            <div>
              <p>Total Assigned</p>
              <h2>{tickets.length}</h2>
            </div>
          </div>

          <div className="agent-stat-card">
            <div className="agent-stat-icon open">
              <AlertCircle size={22} />
            </div>
            <div>
              <p>Open</p>
              <h2>{openTickets}</h2>
            </div>
          </div>

          <div className="agent-stat-card">
            <div className="agent-stat-icon progress">
              <Clock size={22} />
            </div>
            <div>
              <p>In Progress</p>
              <h2>{inProgressTickets}</h2>
            </div>
          </div>

          <div className="agent-stat-card">
            <div className="agent-stat-icon resolved">
              <CheckCircle size={22} />
            </div>
            <div>
              <p>Resolved</p>
              <h2>{resolvedTickets}</h2>
            </div>
          </div>
        </section>

        <section className="agent-tickets-section">
          <div className="agent-section-heading">
            <div>
              <h2>My Assigned Tickets</h2>
              <p>View your tickets and update their status.</p>
            </div>

            <span className="agent-ticket-count">
              {tickets.length} Tickets
            </span>
          </div>

          {error && <div className="agent-message error">{error}</div>}
          {success && <div className="agent-message success">{success}</div>}

          {loading ? (
            <div className="agent-empty-state">
              <RefreshCw size={25} className="agent-spin" />
              <p>Loading your tickets...</p>
            </div>
          ) : tickets.length === 0 ? (
            <div className="agent-empty-state">
              <Ticket size={35} />
              <h3>No tickets assigned</h3>
              <p>New tickets assigned to you will appear here.</p>
            </div>
          ) : (
            <div className="agent-ticket-list">
              {tickets.map((ticket) => (
                <article className="agent-ticket-card" key={ticket._id}>
                  <div className="agent-ticket-header">
                    <div>
                      <span className="agent-ticket-id">
                        Ticket #{ticket._id.slice(-6).toUpperCase()}
                      </span>
                      <h3>{ticket.subject}</h3>
                    </div>

                    <span
                      className={`agent-priority-badge ${getPriorityClass(
                        ticket.priority
                      )}`}
                    >
                      {ticket.priority || "Medium"}
                    </span>
                  </div>

                  <p className="agent-ticket-description">
                    {ticket.description}
                  </p>

                  <div className="agent-ticket-details">
                    <div>
                      <span>Customer</span>
                      <strong>
                        {ticket.requesterName || "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Email</span>
                      <strong>
                        {ticket.requesterEmail || "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Current Status</span>
                      <strong>
                        <span
                          className={`agent-status-badge ${getStatusClass(
                            ticket.status
                          )}`}
                        >
                          {ticket.status}
                        </span>
                      </strong>
                    </div>
                  </div>

                  <div className="agent-ticket-actions">
  <button
    className="agent-view-btn"
    onClick={() => {
      setSelectedTicket(ticket);
      setResolution(ticket.resolution || "");
      setError("");
      setSuccess("");
    }}
  >
    View Details
  </button>
</div>

                  <div className="agent-ticket-footer">
                    <label htmlFor={`status-${ticket._id}`}>
                      Update Status
                    </label>

                    <select
                      id={`status-${ticket._id}`}
                      value={ticket.status}
                      onChange={(e) =>
                        handleStatusChange(ticket._id, e.target.value)
                      }
                      disabled={
                        updatingTicket === ticket._id ||
                        ticket.status === "Resolved"
                      }
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    {updatingTicket === ticket._id && (
                      <span className="agent-updating-text">
                        Updating...
                      </span>
                    )}

                    {ticket.status === "Resolved" && (
                      <span className="agent-completed-text">
                        <CheckCircle size={15} /> Completed
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        
{selectedTicket && (
  <div
    className="agent-modal-overlay"
    onClick={() => {
      setSelectedTicket(null);
      setResolution("");
    }}
  >
    <div
      className="agent-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="agent-modal-header">
        <div>
          <span className="agent-ticket-id">
            TICKET #{selectedTicket._id.slice(-6).toUpperCase()}
          </span>
          <h2>{selectedTicket.subject}</h2>
          <span className={`agent-status-badge ${getStatusClass(selectedTicket.status)}`}>
            {selectedTicket.status}
          </span>
        </div>

        <button
          type="button"
          className="agent-modal-close"
          onClick={() => {
            setSelectedTicket(null);
            setResolution("");
          }}
        >
          ×
        </button>
      </div>

      <div className="agent-modal-content">

        <div className="agent-detail-group">
  <h3>Customer Information</h3>

  <div className="agent-info-row">
    <span>Customer Name</span>
    <strong>{selectedTicket.requesterName || "Not available"}</strong>
  </div>

  <div className="agent-info-row">
    <span>Email Address</span>
    <strong>{selectedTicket.requesterEmail || "Not available"}</strong>
  </div>

  <div className="agent-info-row">
    <span>Phone Number</span>
    <strong>{selectedTicket.requesterPhone || "Not available"}</strong>
  </div>

  <div className="agent-info-row">
    <span>Priority</span>
    <strong>{selectedTicket.priority}</strong>
  </div>
</div>

        <div className="agent-detail-group">
  <h3>Customer Complaint</h3>
  <div className="agent-complaint-box">
    {selectedTicket.description}
  </div>
</div>

        <div className="agent-detail-group">
  <h3>AI Analysis</h3>

  <div className="agent-info-row">
    <span>Category</span>
    <strong>{selectedTicket.category || "Other"}</strong>
  </div>

  <div className="agent-info-row">
    <span>Sentiment</span>
    <strong>{selectedTicket.sentiment || "Neutral"}</strong>
  </div>

  <div className="agent-info-row">
    <span>AI Generated Summary</span>
    <strong>{selectedTicket.summary || "No summary available."}</strong>
  </div>
</div>
       {selectedTicket.suggestedReply && (
  <div className="agent-detail-group">
    <h3>AI Suggested Reply</h3>
    <div className="agent-suggested-reply">
      <div className="suggested-reply-label">
        <span>AI Generated Response</span>
      </div>
      <p>{selectedTicket.suggestedReply}</p>
    </div>
  </div>
)}
        {selectedTicket.status === "Resolved" ? (
          <section className="agent-detail-section">
            <h3>Resolution Details</h3>

            <div className="agent-resolution-display">
              <p>{selectedTicket.resolution || "No resolution notes available."}</p>

              {selectedTicket.resolvedAt && (
                <span>
                  Resolved on:{" "}
                  {new Date(selectedTicket.resolvedAt).toLocaleString()}
                </span>
              )}
            </div>
          </section>
        ) : (
          <section className="agent-detail-section">
            <h3>Resolve Customer Ticket</h3>

            <div className="agent-resolution-form">
              <label htmlFor="resolution-notes">
                Resolution Notes
              </label>

              <textarea
                id="resolution-notes"
                rows={5}
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                placeholder="Describe the steps taken to resolve the customer's issue..."
              />

              <button
                type="button"
                className="agent-resolve-btn"
                onClick={handleResolveTicket}
                disabled={resolving}
              >
                {resolving ? "Resolving..." : "Resolve Ticket"}
              </button>
            </div>
          </section>
        )}

      </div>
    </div>
  </div>
)}

      </main>
    </div>
  );
};

export default AgentDashboard;