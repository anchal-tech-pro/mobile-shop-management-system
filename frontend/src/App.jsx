
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import Register from "./pages/Register";
import Login from "./pages/Login";

import MainLayout from "./layouts/MainLayout";

import Dashboard from "./pages/Dashboard";
import Mobiles from "./pages/Mobiles";
import Customers from "./pages/Customers";
import Suppliers from "./pages/Suppliers";
import Purchase from "./pages/Purchase";
import Sales from "./pages/Sales";
import Billing from "./pages/Billing";
import Employees from "./pages/Employees";
import Reports from "./pages/Reports";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>

            <Route path="/" element={<Dashboard />} />
            <Route path="/mobiles" element={<Mobiles />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/purchases" element={<Purchase />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/employees" element={<Employees />} />

            {/* Reports & Analytics */}
            <Route path="/reports" element={<Reports />} />

          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
