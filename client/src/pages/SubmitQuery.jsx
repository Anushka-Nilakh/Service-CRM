import { useState } from "react";
import API from "../services/api";
import { Headphones, Send, CheckCircle } from "lucide-react";

function SubmitQuery() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [ticketId, setTicketId] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");
    setTicketId("");

    try {
      const response = await API.post("/public/submit", formData);

      setSuccess(response.data.message);
      setTicketId(response.data.ticketId);

      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        description: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="query-page">
      <div className="query-card">
        <div className="query-header">
          <div className="query-icon">
            <Headphones size={28} />
          </div>

          <h1>How can we help you?</h1>
          <p>
            Submit your question or complaint. Our support team
            will review it and get back to you.
          </p>
        </div>

        {success && (
          <div className="query-success">
            <CheckCircle size={20} />
            <div>
              <strong>{success}</strong>
              <p>Your ticket ID: {ticketId}</p>
              <p>Please save this ID for future reference.</p>
            </div>
          </div>
        )}

        {error && <div className="query-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Full Name *</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            maxLength={100}
            required
          />

          <label>Email Address *</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            maxLength={254}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChange={handleChange}
            maxLength={20}
          />

          <label>Subject *</label>
          <input
            type="text"
            name="subject"
            placeholder="Briefly describe your issue"
            value={formData.subject}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label>Describe Your Query *</label>
          <textarea
            name="description"
            placeholder="Explain your issue in detail..."
            value={formData.description}
            onChange={handleChange}
            maxLength={3000}
            rows={5}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Query"}
            {!loading && <Send size={17} />}
          </button>
        </form>

        <p className="query-footer">
          Your query will be handled by our customer support team.
        </p>
      </div>
    </div>
  );
}

export default SubmitQuery;