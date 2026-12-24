
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { LogOut, Ticket, RefreshCw } from "lucide-react";

const AgentDashboard = () => {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchTickets = async () => {
    try {
      const response = await API.get("/tickets");
      setTickets(response.data.tickets || []);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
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

  return (
    <div style={{ padding: "30px" }}>
      <h1>Agent Dashboard</h1>
      <p>Welcome, {user.name || "Agent"}</p>

      <button onClick={fetchTickets}>
        <RefreshCw size={16} /> Refresh Tickets
      </button>

      <button onClick={handleLogout}>
        <LogOut size={16} /> Logout
      </button>

      <h2>My Assigned Tickets</h2>

      {loading ? (
        <p>Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <p>No tickets assigned to you yet.</p>
      ) : (
        tickets.map((ticket) => (
          <div
            key={ticket._id}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              marginTop: "12px",
              borderRadius: "8px",
            }}
          >
            <h3>{ticket.subject}</h3>
            <p>{ticket.description}</p>
            <p>Status: {ticket.status}</p>
            <p>Priority: {ticket.priority}</p>
            <p>Customer: {ticket.requesterName || "Not available"}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default AgentDashboard;
