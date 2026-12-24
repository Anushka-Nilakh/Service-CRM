
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Headphones,
  Ticket,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  LogOut,
  Plus,
  Users,
} from "lucide-react";

import API from "../services/api";

const Dashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
    urgentTickets: 0,
  });

  const [tickets, setTickets] = useState([]);
  const [agents, setAgents] = useState([]);

  const [selectedAgents, setSelectedAgents] = useState({});
  const [assigningTicketId, setAssigningTicketId] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assignmentMessage, setAssignmentMessage] = useState("");

  // FETCH DASHBOARD DATA
  const fetchDashboard = async () => {
    try {
      setError("");

      const response = await API.get("/dashboard/stats");

      setStats(
        response.data.stats || {
          totalTickets: 0,
          openTickets: 0,
          inProgressTickets: 0,
          resolvedTickets: 0,
          urgentTickets: 0,
        }
      );

      setTickets(response.data.recentTickets || []);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.response?.data?.message || "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  // FETCH AGENTS
  const fetchAgents = async () => {
    try {
      const response = await API.get("/tickets/agents");
      setAgents(response.data.agents || []);
    } catch (err) {
      console.error("Error fetching agents:", err);
    }
  };

  // ASSIGN TICKET TO AGENT
  const handleAssignTicket = async (ticketId) => {
    const agentId = selectedAgents[ticketId];

    if (!agentId) {
      setAssignmentMessage("Please select an agent first.");
      return;
    }

    try {
      setAssigningTicketId(ticketId);
      setAssignmentMessage("");

      await API.patch(`/tickets/${ticketId}/assign`, {
        agentId,
      });

      setAssignmentMessage("Ticket assigned successfully!");

      await fetchDashboard();
    } catch (err) {
      console.error("Assignment error:", err);

      setAssignmentMessage(
        err.response?.data?.message || "Failed to assign ticket."
      );
    } finally {
      setAssigningTicketId("");
    }
  };

  // REFRESH DASHBOARD
  const handleRefresh = () => {
    fetchDashboard();
    fetchAgents();
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // STATUS STYLING
  const getStatusClass = (status) => {
    switch (status) {
      case "Open":
        return "status-open";

      case "In Progress":
        return "status-progress";

      case "Resolved":
        return "status-resolved";

      case "Closed":
        return "status-closed";

      default:
        return "";
    }
  };

  // PRIORITY STYLING
  const getPriorityClass = (priority) => {
    switch (priority) {
      case "Urgent":
        return "priority-urgent";

      case "High":
        return "priority-high";

      case "Medium":
        return "priority-medium";

      case "Low":
        return "priority-low";

      default:
        return "";
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchAgents();
  }, []);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-container">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Headphones size={28} />
          <h2>ServiceFlow</h2>
        </div>

        <nav className="sidebar-menu">
          <div className="sidebar-link active">
            <Ticket size={19} />
            Dashboard
          </div>

          <div
            className="sidebar-link"
            onClick={() => navigate("/customers")}
            style={{ cursor: "pointer" }}
          >
            <Users size={19} />
            Customers
          </div>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="dashboard-topbar">
          <div>
            <h2>Admin Dashboard</h2>
            <p>Manage customer queries and support tickets</p>
          </div>

          <button className="refresh-btn" onClick={handleRefresh}>
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* ASSIGNMENT MESSAGE */}
        {assignmentMessage && (
          <div className="dashboard-error">
            {assignmentMessage}
          </div>
        )}

        {/* WELCOME SECTION */}
        <section className="welcome-section">
          <div>
            <h1>Welcome to ServiceFlow</h1>
            <p>
              Monitor customer queries, manage support tickets,
              and assign work to your support team.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={() => navigate("/submit-query")}
          >
            <Plus size={18} />
            Customer Query Form
          </button>
        </section>

        {/* STATISTICS CARDS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon blue">
              <Ticket size={23} />
            </div>
            <h3>Total Tickets</h3>
            <h2>{stats.totalTickets}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock size={23} />
            </div>
            <h3>Open Tickets</h3>
            <h2>{stats.openTickets}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <RefreshCw size={23} />
            </div>
            <h3>In Progress</h3>
            <h2>{stats.inProgressTickets}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle size={23} />
            </div>
            <h3>Resolved Tickets</h3>
            <h2>{stats.resolvedTickets}</h2>
          </div>

        </section>

        {/* URGENT TICKETS */}
        <section className="urgent-banner">
          <div className="urgent-icon">
            <AlertCircle size={24} />
          </div>

          <div>
            <h3>Urgent Tickets</h3>
            <p>Tickets that require immediate attention</p>
          </div>

          <h2>{stats.urgentTickets}</h2>
        </section>

        {/* RECENT TICKETS */}
        <section className="tickets-section">

          <div className="section-heading">
            <div>
              <h2>Recent Customer Queries</h2>
              <p>View and assign incoming support tickets</p>
            </div>
          </div>

          <div className="table-container">
            <table className="tickets-table">

              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Assigned Agent</th>
                </tr>
              </thead>

              <tbody>
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-message">
                      No customer queries found.
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => (
                    <tr key={ticket._id}>

                      {/* CUSTOMER */}
                      <td>
                        <strong>
                          {ticket.requesterName ||
                            ticket.customer?.name ||
                            "Unknown Customer"}
                        </strong>

                        <small>
                          {ticket.requesterEmail ||
                            ticket.customer?.email ||
                            ""}
                        </small>
                      </td>

                      {/* SUBJECT */}
                      <td>{ticket.subject}</td>

                      {/* PRIORITY */}
                      <td>
                        <span
                          className={`priority-badge ${getPriorityClass(
                            ticket.priority
                          )}`}
                        >
                          {ticket.priority}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td>
                        <span
                          className={`status-badge ${getStatusClass(
                            ticket.status
                          )}`}
                        >
                          {ticket.status}
                        </span>
                      </td>

                      {/* DATE */}
                      <td>
                        {ticket.createdAt
                          ? new Date(ticket.createdAt).toLocaleDateString()
                          : "-"}
                      </td>

                      {/* ASSIGN AGENT */}
                      <td>
                        <select
                          value={
                            selectedAgents[ticket._id] ||
                            ticket.assignedTo?._id ||
                            ""
                          }
                          onChange={(e) =>
                            setSelectedAgents((prev) => ({
                              ...prev,
                              [ticket._id]: e.target.value,
                            }))
                          }
                        >
                          <option value="">Select Agent</option>

                          {agents.map((agent) => (
                            <option key={agent._id} value={agent._id}>
                              {agent.name}
                            </option>
                          ))}
                        </select>

                        <button
                          className="assign-btn"
                          onClick={() =>
                            handleAssignTicket(ticket._id)
                          }
                          disabled={assigningTicketId === ticket._id}
                        >
                          {assigningTicketId === ticket._id
                            ? "Assigning..."
                            : "Assign"}
                        </button>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>

        </section>

      </main>
    </div>
  );
};

export default Dashboard;
