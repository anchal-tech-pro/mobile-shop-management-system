
import { useEffect, useState } from "react";
import "./Mobiles.css";
import {
  getAllMobiles,
  addMobile,
  updateMobile,
  deleteMobile,
  searchMobiles,
  getLowStockMobiles,
} from "../services/mobileService";

// Default form values
const initialForm = {
  brand: "",
  model: "",
  description: "",
  price: "",
  quantity: "",
  ram: "",
  storage: "",
  color: "",
};

function Mobiles() {
  // Inventory states
  const [mobiles, setMobiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Search and filter states
  const [brand, setBrand] = useState("");
  const [threshold, setThreshold] = useState(5);
  const [filterType, setFilterType] = useState("all");

  // Add/Edit form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  // Load inventory when page opens
  useEffect(() => {
    fetchMobiles();
  }, []);

  // GET all mobiles
  const fetchMobiles = async () => {
    try {
      setLoading(true);
      setError("");
      setFilterType("all");

      const data = await getAllMobiles();
      setMobiles(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load mobiles.");
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open Add Mobile form
  const openAddForm = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Open Edit Mobile form
  const handleEdit = (mobile) => {
    setEditingId(mobile.id);

    setFormData({
      brand: mobile.brand || "",
      model: mobile.model || "",
      description: mobile.description || "",
      price: mobile.price ?? "",
      quantity: mobile.quantity ?? "",
      ram: mobile.ram || "",
      storage: mobile.storage || "",
      color: mobile.color || "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Save new mobile or update existing mobile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.brand.trim() ||
      !formData.model.trim() ||
      formData.price === "" ||
      formData.quantity === ""
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) <= 0 ||
      !Number.isInteger(Number(formData.quantity)) ||
      Number(formData.quantity) < 0
    ) {
      setError("Enter a valid price and quantity.");
      return;
    }

    const mobileData = {
      ...formData,
      brand: formData.brand.trim(),
      model: formData.model.trim(),
      price: Number(formData.price),
      quantity: Number(formData.quantity),
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        await updateMobile(editingId, mobileData);
        setSuccess("Mobile updated successfully!");
      } else {
        await addMobile(mobileData);
        setSuccess("Mobile added successfully!");
      }

      setFormData(initialForm);
      setEditingId(null);
      setShowForm(false);

      await fetchMobiles();
    } catch (err) {
      console.error("Save Mobile Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save mobile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete mobile
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this mobile?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteMobile(id);

      setSuccess("Mobile deleted successfully!");

      await fetchMobiles();
    } catch (err) {
      console.error("Delete Mobile Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete mobile."
      );
    }
  };

  // Search by brand
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!brand.trim()) {
      fetchMobiles();
      return;
    }

    try {
      setLoading(true);
      setError("");
      setFilterType("search");

      const data = await searchMobiles(brand.trim());
      setMobiles(data);
    } catch (err) {
      console.error(err);
      setError("Mobile search failed.");
    } finally {
      setLoading(false);
    }
  };

  // Low stock filter
  const handleLowStock = async () => {
    if (
      threshold === "" ||
      !Number.isInteger(Number(threshold)) ||
      Number(threshold) < 0
    ) {
      setError("Enter a valid stock threshold.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setFilterType("low-stock");

      const data = await getLowStockMobiles(Number(threshold));
      setMobiles(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load low-stock mobiles.");
    } finally {
      setLoading(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="dashboard-panel">
        Loading mobiles...
      </div>
    );
  }

  // Main UI
  return (
   <div className="dashboard mobile-inventory-page">

      {/* Page Heading */}
      <div className="dashboard-heading">
        <h1>Mobile Inventory</h1>

        <p>
          Manage your mobile stock and product details.
        </p>

        <button onClick={openAddForm}>
          + Add New Mobile
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="dashboard-panel">
          <p>{success}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="dashboard-panel">
          <p>{error}</p>
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="dashboard-panel">

          <h2>
            {editingId !== null
              ? "Edit Mobile"
              : "Add New Mobile"}
          </h2>

          <form onSubmit={handleSubmit}>

            <div>
              <label>Brand *</label>

              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleInputChange}
                placeholder="Samsung"
                required
              />
            </div>

            <div>
              <label>Model *</label>

              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleInputChange}
                placeholder="Galaxy S25"
                required
              />
            </div>

            <div>
              <label>Description</label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Mobile description"
              />
            </div>

            <div>
              <label>Price (INR) *</label>

              <input
                type="number"
                name="price"
                min="0.01"
                step="0.01"
                value={formData.price}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label>Quantity *</label>

              <input
                type="number"
                name="quantity"
                min="0"
                step="1"
                value={formData.quantity}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <label>RAM</label>

              <input
                type="text"
                name="ram"
                value={formData.ram}
                onChange={handleInputChange}
                placeholder="8GB"
              />
            </div>

            <div>
              <label>Storage</label>

              <input
                type="text"
                name="storage"
                value={formData.storage}
                onChange={handleInputChange}
                placeholder="256GB"
              />
            </div>

            <div>
              <label>Color</label>

              <input
                type="text"
                name="color"
                value={formData.color}
                onChange={handleInputChange}
                placeholder="Black"
              />
            </div>

            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId !== null
                ? "Update Mobile"
                : "Save Mobile"}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData(initialForm);
                setError("");
              }}
            >
              Cancel
            </button>

          </form>
        </div>
      )}

      {/* Inventory Filters */}
      <div className="dashboard-panel">

        <h2>Inventory Filters</h2>

        {/* Search */}
        <form onSubmit={handleSearch}>

          <input
            type="text"
            placeholder="Search by brand..."
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
          />

          <button type="submit">
            Search
          </button>

        </form>

        <hr />

        {/* Low Stock */}
        <div>
          <label>Low Stock Threshold: </label>

          <input
            type="number"
            min="0"
            step="1"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
          />

          <button onClick={handleLowStock}>
            Show Low Stock
          </button>
        </div>

        <hr />

        <button onClick={fetchMobiles}>
          Show All Mobiles / Refresh
        </button>

      </div>

      {/* Mobile Inventory Table */}
      <div className="dashboard-panel">

        <h2>
          {filterType === "search"
            ? "Search Results"
            : filterType === "low-stock"
            ? "Low Stock Mobiles"
            : "All Mobiles"}{" "}
          ({mobiles.length})
        </h2>

        {mobiles.length === 0 ? (
          <p>No mobile records found.</p>
        ) : (

          <div style={{ overflowX: "auto" }}>

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
              }}
            >

              <thead>
                <tr>
                  <th align="left">ID</th>
                  <th align="left">Brand</th>
                  <th align="left">Model</th>
                  <th align="left">Price</th>
                  <th align="left">RAM</th>
                  <th align="left">Storage</th>
                  <th align="left">Color</th>
                  <th align="left">Quantity</th>
                  <th align="left">Actions</th>
                </tr>
              </thead>

              <tbody>

                {mobiles.map((mobile) => (

                  <tr key={mobile.id}>

                    <td>{mobile.id}</td>

                    <td>{mobile.brand}</td>

                    <td>{mobile.model}</td>

                    <td>
                      {Number(mobile.price).toLocaleString(
                        "en-IN",
                        {
                          style: "currency",
                          currency: "INR",
                        }
                      )}
                    </td>

                    <td>{mobile.ram || "-"}</td>

                    <td>{mobile.storage || "-"}</td>

                    <td>{mobile.color || "-"}</td>

                    <td>{mobile.quantity}</td>

                    <td>
                      <button
                        type="button"
                        onClick={() => handleEdit(mobile)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(mobile.id)}
                      >
                        Delete
                      </button>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}

export default Mobiles;
