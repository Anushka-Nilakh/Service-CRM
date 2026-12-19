import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import SubmitQuery from "./pages/SubmitQuery";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/submit-query" element={<SubmitQuery />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;