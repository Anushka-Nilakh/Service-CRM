
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Eye,
} from "lucide-react";

import API from "../services/api";
import "./CustomerDashboard.css";

const CustomerDashboard = () => {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchTickets = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await API.get("/tickets");

      setTickets(response.data.tickets || []);
    } catch (err) {
      console.error("Customer tickets error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load your complaints."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const openTicket = (ticketId) => {
    navigate(`/customer/tickets/${ticketId}`);
  };

  const totalTickets = tickets.length;
  const openTickets = tickets.filter(
    (ticket) => ticket.status === "Open"
  ).length;
  const inProgressTickets = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;
  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(/\s+/g, "-");
  };

  return (
    <div className="customer-dashboard">

      <aside className="customer-sidebar">
        <div className="customer-brand">
          <Ticket size={26} />
          <h2>ServiceFlow</h2>
        </div>

        <div className="customer-sidebar-profile">
          <div className="customer-avatar">C</div>
          <div>
            <h3>Customer Portal</h3>
            <p>Welcome back!</p>
          </div>
        </div>

        <nav className="customer-navigation">
          <div className="customer-nav-item active">
            <Ticket size={18} />
            <span>My Complaints</span>
          </div>
        </nav>

        <button
          className="customer-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="customer-main">

        <header className="customer-header">
          <div>
            <h1>My Dashboard</h1>
            <p>Track and manage your submitted complaints.</p>
          </div>

          <button
            className="customer-refresh-btn"
            onClick={() => fetchTickets(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        <section className="customer-stats-grid">

          <div className="customer-stat-card">
            <div className="customer-stat-icon purple">
              <Ticket />
            </div>
            <div>
              <p>Total Complaints</p>
              <h2>{totalTickets}</h2>
            </div>
          </div>

          <div className="customer-stat-card">
            <div className="customer-stat-icon orange">
              <AlertCircle />
            </div>
            <div>
              <p>Open</p>
              <h2>{openTickets}</h2>
            </div>
          </div>

          <div className="customer-stat-card">
            <div className="customer-stat-icon blue">
              <Clock />
            </div>
            <div>
              <p>In Progress</p>
              <h2>{inProgressTickets}</h2>
            </div>
          </div>

          <div className="customer-stat-card">
            <div className="customer-stat-icon green">
              <CheckCircle />
            </div>
            <div>
              <p>Resolved</p>
              <h2>{resolvedTickets}</h2>
            </div>
          </div>

        </section>

        <section className="customer-tickets-section">

          <div className="customer-section-header">
            <div>
              <h2>My Complaints</h2>
              <p>View the status of all your submitted complaints.</p>
            </div>
            <span className="customer-ticket-count">
              {totalTickets} Tickets
            </span>
          </div>

          {error && (
            <div className="customer-error">{error}</div>
          )}

          {loading ? (
            <div className="customer-loading">
              Loading your complaints...
            </div>
          ) : tickets.length === 0 ? (
            <div className="customer-empty">
              <Ticket size={40} />
              <h3>No complaints yet</h3>
              <p>Your submitted complaints will appear here.</p>
            </div>
          ) : (
            <div className="customer-ticket-list">

              {tickets.map((ticket) => (
                <div
                  className="customer-ticket-card"
                  key={ticket._id}
                >

                  <div className="customer-ticket-top">
                    <div>
                      <span className="customer-ticket-id">
                        #{ticket._id.slice(-6).toUpperCase()}
                      </span>
                      <h3>{ticket.subject}</h3>
                    </div>

                    <span
                      className={`customer-status ${getStatusClass(
                        ticket.status
                      )}`}
                    >
                      {ticket.status}
                    </span>
                  </div>

                  <p className="customer-ticket-description">
                    {ticket.description}
                  </p>

                  <div className="customer-ticket-meta">
                    <span>Priority: {ticket.priority}</span>
                    <span>Category: {ticket.category}</span>
                    <span>
                      Submitted:{" "}
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="customer-ticket-footer">
                    <span>
                      {ticket.assignedTo
                        ? `Assigned to: ${ticket.assignedTo.name}`
                        : "Awaiting agent assignment"}
                    </span>

                    <button
                      onClick={() => openTicket(ticket._id)}
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
};

export default CustomerDashboard;
