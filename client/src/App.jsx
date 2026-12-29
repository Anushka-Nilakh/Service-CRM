import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import SubmitQuery from "./pages/SubmitQuery";
import Customers from "./pages/Customers";
import AgentDashboard from "./pages/AgentDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import CustomerTicketDetails from "./pages/CustomerTicketDetails";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
<Route path="/agent-dashboard" element={<AgentDashboard />} />
<Route path="/customer-dashboard" element={<CustomerDashboard />} />
<Route
  path="/customer/tickets/:id"
  element={<CustomerTicketDetails />}
/>
        <Route path="/submit-query" element={<SubmitQuery />} />
        <Route path="/customers" element={<Customers />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;