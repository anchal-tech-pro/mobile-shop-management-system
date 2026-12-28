
import { useLocation, useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../services/authService";

const pageNames = {
  "/": "Dashboard",
  "/mobiles": "Mobile Inventory",
  "/customers": "Customers",
  "/suppliers": "Suppliers",
  "/purchases": "Purchases",
  "/sales": "Sales",
  "/billing": "Billing",
  "/employees": "Employees",
  "/reports": "Reports",
};

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentPage =
    pageNames[location.pathname] || "Mobile Shop Management";

  const user = getCurrentUser();

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-title">
        <h2>{currentPage}</h2>
        <p>Welcome to Mobile Shop Management</p>
      </div>

      <div className="navbar-actions">
        <input
          type="search"
          placeholder="Search..."
          className="navbar-search"
        />

        <div className="navbar-profile">
          <div className="profile-avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="profile-info">
            <strong>{user?.name || "User"}</strong>
            <small>{user?.role || "Employee"}</small>
          </div>
        </div>

        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
