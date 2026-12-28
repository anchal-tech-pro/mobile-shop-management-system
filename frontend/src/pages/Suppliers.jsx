
import { useEffect, useState } from "react";
import "./Suppliers.css";

import {
  getAllSuppliers,
  addSupplier,
  updateSupplier,
  deleteSupplier,
} from "../services/supplierService";

const initialForm = {
  name: "",
  companyName: "",
  email: "",
  phone: "",
  address: "",
};

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      const data = await getAllSuppliers();
      setSuppliers(data);
      setError("");
    } catch (err) {
      setError("Unable to load suppliers.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!formData.name.trim()) {
      setError("Supplier name is required.");
      return;
    }

    if (!formData.companyName.trim()) {
      setError("Company name is required.");
      return;
    }

    if (
      formData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      setError("Enter a valid email address.");
      return;
    }

    if (formData.phone && !/^[0-9]{10}$/.test(formData.phone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    try {
      if (editingId) {
        await updateSupplier(editingId, formData);
        setMessage("Supplier updated successfully!");
      } else {
        await addSupplier(formData);
        setMessage("Supplier added successfully!");
      }

      resetForm();
      await loadSuppliers();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to save supplier."
      );
    }
  };

  const handleEdit = (supplier) => {
    setFormData({
      name: supplier.name || "",
      companyName: supplier.companyName || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
    });

    setEditingId(supplier.id);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) {
      return;
    }

    try {
      await deleteSupplier(id);
      setMessage("Supplier deleted successfully!");
      setError("");
      await loadSuppliers();
    } catch (err) {
      setError("Unable to delete supplier.");
    }
  };

  const filteredSuppliers = suppliers.filter((supplier) => {
    const term = search.toLowerCase();

    return (
      supplier.name?.toLowerCase().includes(term) ||
      supplier.companyName?.toLowerCase().includes(term) ||
      supplier.email?.toLowerCase().includes(term) ||
      supplier.phone?.includes(term)
    );
  });

  return (
    <div className="suppliers-page">
      <div className="page-header">
        <div>
          <h1>Supplier Management</h1>
          <p>Manage your mobile shop suppliers.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add Supplier
        </button>
      </div>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <form className="supplier-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Supplier" : "Add New Supplier"}</h2>

          <div className="form-grid">
            <input
              type="text"
              name="name"
              placeholder="Supplier Name"
              value={formData.name}
              onChange={handleChange}
              maxLength={100}
              required
            />

            <input
              type="text"
              name="companyName"
              placeholder="Company Name"
              value={formData.companyName}
              onChange={handleChange}
              maxLength={100}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              maxLength={150}
            />

            <input
              type="tel"
              name="phone"
              placeholder="10 Digit Phone Number"
              value={formData.phone}
              onChange={handleChange}
              maxLength={10}
            />

            <input
              type="text"
              name="address"
              placeholder="Company Address"
              value={formData.address}
              onChange={handleChange}
              maxLength={500}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="primary-btn">
              {editingId ? "Update Supplier" : "Save Supplier"}
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="customer-toolbar">
        <input
          type="search"
          placeholder="Search by name, company, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button className="secondary-btn" onClick={loadSuppliers}>
          Refresh
        </button>
      </div>

      <div className="customer-count">
        Total Suppliers: {suppliers.length}
      </div>

      {loading ? (
        <p>Loading suppliers...</p>
      ) : filteredSuppliers.length === 0 ? (
        <p className="empty-message">No suppliers found.</p>
      ) : (
        <div className="table-container">
          <table className="customer-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Supplier Name</th>
                <th>Company</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredSuppliers.map((supplier) => (
                <tr key={supplier.id}>
                  <td>{supplier.id}</td>
                  <td>{supplier.name}</td>
                  <td>{supplier.companyName}</td>
                  <td>{supplier.email || "-"}</td>
                  <td>{supplier.phone || "-"}</td>
                  <td>{supplier.address || "-"}</td>

                  <td>
                    <div className="table-actions">
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(supplier)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(supplier.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Suppliers;
