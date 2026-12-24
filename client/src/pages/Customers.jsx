
import { useEffect, useState } from "react";
import {
  Users, Search, Plus, Pencil, Trash2, X, Mail, Phone
} from "lucide-react";
import API from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    company: "",
    address: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await API.get("/customers");
      setCustomers(response.data.customers || response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingId) {
        await API.put(`/customers/${editingId}`, formData);
      } else {
        await API.post("/customers", formData);
      }

      setFormData(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save customer");
    }
  };

  const handleEdit = (customer) => {
    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      company: customer.company || "",
      address: customer.address || "",
    });

    setEditingId(customer._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/customers/${id}`);
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete customer");
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const term = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(term) ||
      customer.email?.toLowerCase().includes(term) ||
      customer.company?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="customers-page">
      <header className="customers-header">
        <div>
          <h1>Customers</h1>
          <p>Manage your customer information and relationships.</p>
        </div>

        <button
          className="add-customer-btn"
          onClick={() => {
            setFormData(emptyForm);
            setEditingId(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} /> Add Customer
        </button>
      </header>

      <div className="customers-toolbar">
        <div className="customer-search">
          <Search size={18} />
          <input
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span>{filteredCustomers.length} customers</span>
      </div>

      {error && <div className="customer-error">{error}</div>}

      {showForm && (
        <div className="customer-modal-backdrop">
          <div className="customer-modal">
            <div className="customer-modal-header">
              <h2>{editingId ? "Edit Customer" : "Add Customer"}</h2>
              <button
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name *</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              <label>Phone</label>
              <input
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />

              <label>Company</label>
              <input
                name="company"
                value={formData.company}
                onChange={handleChange}
              />

              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
              />

              <button type="submit" className="add-customer-btn">
                {editingId ? "Update Customer" : "Save Customer"}
              </button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="customers-empty">Loading customers...</p>
      ) : filteredCustomers.length === 0 ? (
        <div className="customers-empty">
          <Users size={40} />
          <h3>No customers found</h3>
          <p>Add a customer or try another search.</p>
        </div>
      ) : (
        <div className="customers-grid">
          {filteredCustomers.map((customer) => (
            <div className="customer-card" key={customer._id}>
              <div className="customer-card-top">
                <div className="customer-avatar">
                  {customer.name?.charAt(0).toUpperCase()}
                </div>

                <div className="customer-actions">
                  <button onClick={() => handleEdit(customer)} title="Edit">
                    <Pencil size={17} />
                  </button>
                  <button
                    onClick={() => handleDelete(customer._id)}
                    title="Delete"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>

              <h3>{customer.name}</h3>
              <p className="customer-company">
                {customer.company || "Individual Customer"}
              </p>

              <div className="customer-contact">
                <p><Mail size={15} /> {customer.email}</p>
                <p><Phone size={15} /> {customer.phone || "Not provided"}</p>
              </div>

              <span className={`customer-status ${customer.status?.toLowerCase()}`}>
                {customer.status || "Active"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Customers;
