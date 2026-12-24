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

function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
    urgentTickets: 0,
  });

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/dashboard/stats");

      setStats(response.data.stats);
      setTickets(response.data.recentTickets || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const cards = [
    {
      title: "Total Tickets",
      value: stats.totalTickets,
      icon: Ticket,
      color: "blue",
    },
    {
      title: "Open Tickets",
      value: stats.openTickets,
      icon: AlertCircle,
      color: "orange",
    },
    {
      title: "In Progress",
      value: stats.inProgressTickets,
      icon: Clock,
      color: "purple",
    },
    {
      title: "Resolved",
      value: stats.resolvedTickets,
      icon: CheckCircle,
      color: "green",
    },
  ];

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(" ", "-");
  };

  const getPriorityClass = (priority) => {
    return priority.toLowerCase();
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your dashboard...
      </div>
    );
  }

 return (
  <div className="dashboard-page">
    <aside className="dashboard-sidebar">
      <div className="dashboard-brand">
        <div className="brand-icon">
          <Headphones size={23} />
        </div>
        <span>ServiceFlow</span>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-label">WORKSPACE</p>

        {/* Dashboard */}
        <div
          className="sidebar-link active"
          onClick={() => navigate("/dashboard")}
          style={{ cursor: "pointer" }}
        >
          <Ticket size={19} />
          Dashboard
        </div>

        {/* Customers */}
        <div
          className="sidebar-link"
          onClick={() => navigate("/customers")}
          style={{ cursor: "pointer" }}
        >
          <Users size={19} />
          Customers
        </div>
      </div>

      <div className="sidebar-bottom">
        <button onClick={handleLogout}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>

    <main className="dashboard-main">
      <header className="dashboard-topbar">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your customer support activity</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchDashboard}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      <section className="welcome-section">
        <div>
          <h2>Welcome back!</h2>
          <p>Here's what's happening with your support tickets.</p>
        </div>

        <button
          className="new-query-button"
          onClick={() => navigate("/submit-query")}
        >
          <Plus size={18} />
          Customer Query Form
        </button>
      </section>

      <section className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="stat-card" key={card.title}>
              <div className={`stat-icon ${card.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <p>{card.title}</p>
                <h2>{card.value}</h2>
              </div>
            </div>
          );
        })}
      </section>

      <section className="urgent-banner">
        <AlertCircle size={22} />
        <div>
          <strong>{stats.urgentTickets} urgent tickets</strong>
          <p>Tickets requiring immediate attention</p>
        </div>
      </section>

      <section className="tickets-section">
        <div className="tickets-heading">
          <div>
            <h2>Recent Customer Queries</h2>
            <p>Latest tickets submitted by your customers</p>
          </div>
        </div>

        {tickets.length === 0 ? (
          <div className="empty-tickets">
            <Ticket size={35} />
            <h3>No tickets yet</h3>
            <p>Customer queries will appear here.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="tickets-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td>
                      <strong>
                        {ticket.requesterName ||
                          ticket.customer?.name ||
                          "Customer"}
                      </strong>
                      <small>
                        {ticket.requesterEmail ||
                          ticket.customer?.email ||
                          ""}
                      </small>
                    </td>

                    <td>{ticket.subject}</td>

                    <td>
                      <span className={`priority ${getPriorityClass(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </td>

                    <td>
                      <span className={`status ${getStatusClass(ticket.status)}`}>
                        {ticket.status}
                      </span>
                    </td>

                    <td>
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  </div>
);
}

export default Dashboard;