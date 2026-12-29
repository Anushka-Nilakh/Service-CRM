
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  User,
  CalendarDays,
  Tag,
  MessageSquare,
  Sparkles,
  ClipboardList,
} from "lucide-react";

import API from "../services/api";
import "./CustomerTicketDetails.css";

const CustomerTicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTicket = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(`/tickets/${id}`);
      setTicket(response.data.ticket);
    } catch (err) {
      console.error("Failed to fetch ticket:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load ticket details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replace(/\s+/g, "-") || "open";
  };

  const getPriorityClass = (priority) => {
    return priority?.toLowerCase() || "medium";
  };

  if (loading) {
    return (
      <div className="customer-ticket-loading">
        <RefreshCw className="spin" size={28} />
        <p>Loading ticket details...</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="customer-ticket-error">
        <AlertCircle size={35} />
        <h2>Unable to Load Ticket</h2>
        <p>{error || "Ticket not found."}</p>

        <button onClick={() => navigate("/customer-dashboard")}>
          Back to Dashboard
        </button>

        <button onClick={fetchTicket}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="customer-ticket-details-page">
      <header className="customer-ticket-topbar">
        <button
          className="customer-back-btn"
          onClick={() => navigate("/customer-dashboard")}
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <h2>ServiceFlow</h2>
      </header>

      <main className="customer-ticket-content">
        <div className="customer-ticket-heading">
          <div>
            <span className="customer-ticket-id">
              Ticket #{ticket._id}
            </span>

            <h1>{ticket.subject}</h1>

            <p>Track your complaint and view its latest updates.</p>
          </div>

          <button
            className="customer-refresh-btn"
            onClick={fetchTicket}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="customer-ticket-layout">
          <section className="customer-ticket-main">

            {/* Ticket Status */}
            <div className="customer-detail-card">
              <h3>
                <ClipboardList size={19} />
                Ticket Overview
              </h3>

              <div className="customer-ticket-badges">
                <span
                  className={`customer-status-badge ${getStatusClass(
                    ticket.status
                  )}`}
                >
                  {ticket.status}
                </span>

                <span
                  className={`customer-priority-badge ${getPriorityClass(
                    ticket.priority
                  )}`}
                >
                  {ticket.priority} Priority
                </span>
              </div>

              <div className="customer-ticket-info-grid">
                <div>
                  <span>Category</span>
                  <strong>{ticket.category || "Other"}</strong>
                </div>

                <div>
                  <span>Submitted On</span>
                  <strong>{formatDate(ticket.createdAt)}</strong>
                </div>

                <div>
                  <span>Last Updated</span>
                  <strong>{formatDate(ticket.updatedAt)}</strong>
                </div>

                <div>
                  <span>Resolved On</span>
                  <strong>
                    {ticket.resolvedAt
                      ? formatDate(ticket.resolvedAt)
                      : "Not resolved yet"}
                  </strong>
                </div>
              </div>
            </div>

            {/* Complaint Description */}
            <div className="customer-detail-card">
              <h3>
                <MessageSquare size={19} />
                Your Complaint
              </h3>

              <div className="customer-description-box">
                {ticket.description}
              </div>
            </div>

            {/* AI Analysis */}
            {(ticket.summary ||
              ticket.sentiment ||
              ticket.suggestedReply) && (
              <div className="customer-detail-card">
                <h3>
                  <Sparkles size={19} />
                  AI Analysis
                </h3>

                {ticket.summary && (
                  <div className="customer-ai-section">
                    <span>Complaint Summary</span>
                    <p>{ticket.summary}</p>
                  </div>
                )}

                {ticket.sentiment && (
                  <div className="customer-ai-section">
                    <span>Detected Sentiment</span>
                    <p>{ticket.sentiment}</p>
                  </div>
                )}

                {ticket.suggestedReply && (
                  <div className="customer-ai-section">
                    <span>Suggested Response</span>
                    <p className="customer-ai-reply">
                      {ticket.suggestedReply}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Resolution */}
            {ticket.status === "Resolved" ||
            ticket.status === "Closed" ? (
              <div className="customer-detail-card customer-resolution-card">
                <h3>
                  <CheckCircle size={19} />
                  Resolution Details
                </h3>

                <div className="customer-resolution-box">
                  {ticket.resolution ||
                    "Your ticket has been marked as resolved."}
                </div>

                {ticket.resolvedAt && (
                  <p className="customer-resolution-date">
                    Resolved on: {formatDate(ticket.resolvedAt)}
                  </p>
                )}
              </div>
            ) : (
              <div className="customer-pending-card">
                <Clock size={22} />
                <div>
                  <h3>We're working on your complaint</h3>
                  <p>
                    Your complaint is being processed. Please check
                    back for updates.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Sidebar Information */}
          <aside className="customer-ticket-sidebar">

            <div className="customer-detail-card">
              <h3>
                <User size={19} />
                Customer Information
              </h3>

              <div className="customer-sidebar-info">
                <span>Name</span>
                <strong>{ticket.requesterName || "Not available"}</strong>
              </div>

              <div className="customer-sidebar-info">
                <span>Email</span>
                <strong>{ticket.requesterEmail || "Not available"}</strong>
              </div>

              <div className="customer-sidebar-info">
                <span>Phone</span>
                <strong>{ticket.requesterPhone || "Not provided"}</strong>
              </div>
            </div>

            <div className="customer-detail-card">
              <h3>
                <User size={19} />
                Assigned Agent
              </h3>

              {ticket.assignedTo ? (
                <div className="customer-agent-info">
                  <div className="customer-agent-avatar">
                    {ticket.assignedTo.name?.charAt(0).toUpperCase() || "A"}
                  </div>

                  <div>
                    <strong>{ticket.assignedTo.name}</strong>
                    <p>{ticket.assignedTo.email}</p>
                  </div>
                </div>
              ) : (
                <p className="customer-unassigned">
                  Your complaint is awaiting agent assignment.
                </p>
              )}
            </div>

            <div className="customer-help-card">
              <AlertCircle size={22} />
              <h3>Need Help?</h3>
              <p>
                If you have additional information about your
                complaint, please contact the support team.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default CustomerTicketDetails;
