
import { useEffect, useState } from "react";
import "./Purchase.css";

import { getAllSuppliers } from "../services/supplierService";
import { getAllMobiles } from "../services/mobileService";

import {
  getAllPurchases,
  addPurchase
} from "../services/purchaseService";

function Purchase() {
  const initialForm = {
    supplierId: "",
    mobileId: "",
    quantity: "",
    purchasePrice: "",
    notes: ""
  };

  const [formData, setFormData] = useState(initialForm);
  const [suppliers, setSuppliers] = useState([]);
  const [mobiles, setMobiles] = useState([]);
  const [purchases, setPurchases] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  // Load all required data
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [supplierData, mobileData, purchaseData] =
        await Promise.all([
          getAllSuppliers(),
          getAllMobiles(),
          getAllPurchases()
        ]);

      setSuppliers(supplierData);
      setMobiles(mobileData);
      setPurchases(purchaseData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load purchase data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Selected mobile
  const selectedMobile = mobiles.find(
    (mobile) => String(mobile.id) === formData.mobileId
  );

  // Calculate total amount
  const totalAmount =
    Number(formData.quantity || 0) *
    Number(formData.purchasePrice || 0);

  // Create purchase
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (
      !formData.supplierId ||
      !formData.mobileId ||
      !formData.quantity ||
      !formData.purchasePrice
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (
      !Number.isInteger(Number(formData.quantity)) ||
      Number(formData.quantity) <= 0
    ) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (
      !Number.isFinite(Number(formData.purchasePrice)) ||
      Number(formData.purchasePrice) <= 0
    ) {
      setError("Purchase price must be greater than zero.");
      return;
    }

    try {
      setSaving(true);

      await addPurchase(formData);

      setMessage(
        "Purchase created successfully. Mobile stock updated!"
      );

      setFormData(initialForm);

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to create purchase."
      );
    } finally {
      setSaving(false);
    }
  };

  // Search purchases
  const filteredPurchases = purchases.filter((purchase) => {
    const supplierName =
      purchase.supplier?.name || "";

    const mobileName =
      `${purchase.mobile?.brand || ""} ${purchase.mobile?.model || ""}`;

    const searchText =
      `${supplierName} ${mobileName} ${purchase.id}`.toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  return (
    <div className="purchase-page">

      <div className="page-header">
        <div>
          <h1>Purchase Management</h1>
          <p>Manage mobile stock purchases from suppliers.</p>
        </div>
      </div>

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Purchase Form */}
      <div className="purchase-form-card">

        <h2>Create New Purchase</h2>

        <form onSubmit={handleSubmit}>

          <div className="purchase-form-grid">

            <div className="form-group">
              <label>Supplier *</label>

              <select
                name="supplierId"
                value={formData.supplierId}
                onChange={handleChange}
                required
              >
                <option value="">Select Supplier</option>

                {suppliers.map((supplier) => (
                  <option
                    key={supplier.id}
                    value={supplier.id}
                  >
                    {supplier.name} - {supplier.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Mobile *</label>

              <select
                name="mobileId"
                value={formData.mobileId}
                onChange={handleChange}
                required
              >
                <option value="">Select Mobile</option>

                {mobiles.map((mobile) => (
                  <option
                    key={mobile.id}
                    value={mobile.id}
                  >
                    {mobile.brand} {mobile.model}
                    {" "} (Stock: {mobile.quantity})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Purchase Quantity *</label>

              <input
                type="number"
                name="quantity"
                min="1"
                step="1"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="Enter quantity"
                required
              />
            </div>

            <div className="form-group">
              <label>Purchase Price Per Mobile (₹) *</label>

              <input
                type="number"
                name="purchasePrice"
                min="0.01"
                step="0.01"
                value={formData.purchasePrice}
                onChange={handleChange}
                placeholder="Enter purchase price"
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Notes</label>

              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Optional purchase details"
              />
            </div>

          </div>

          {selectedMobile && (
            <div className="stock-info">
              Current Stock: {selectedMobile.quantity}
              {" | "}
              Stock After Purchase: {
                Number(selectedMobile.quantity) +
                Number(formData.quantity || 0)
              }
            </div>
          )}

          <div className="purchase-total">
            <span>Total Purchase Amount</span>

            <strong>
              ₹{totalAmount.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </strong>
          </div>

          <button
            type="submit"
            className="primary-btn"
            disabled={saving || loading}
          >
            {saving ? "Saving..." : "Create Purchase"}
          </button>

        </form>
      </div>

      {/* Purchase History */}
      <div className="purchase-history">

        <div className="history-header">
          <h2>Purchase History</h2>

          <input
            type="text"
            placeholder="Search supplier or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading purchases...</p>
        ) : (
          <div className="table-container">

            <table className="purchase-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Supplier</th>
                  <th>Mobile</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredPurchases.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="empty-message">
                      No purchase records found.
                    </td>
                  </tr>
                ) : (
                  filteredPurchases.map((purchase) => (
                    <tr key={purchase.id}>

                      <td>{purchase.id}</td>

                      <td>
                        {purchase.supplier?.name || "N/A"}
                      </td>

                      <td>
                        {purchase.mobile?.brand}{" "}
                        {purchase.mobile?.model}
                      </td>

                      <td>{purchase.quantity}</td>

                      <td>
                        ₹{Number(
                          purchase.purchasePrice
                        ).toLocaleString("en-IN")}
                      </td>

                      <td>
                        ₹{Number(
                          purchase.totalAmount
                        ).toLocaleString("en-IN")}
                      </td>

                      <td>
                        {purchase.purchaseDate
                          ? new Date(
                              purchase.purchaseDate
                            ).toLocaleString("en-IN")
                          : "N/A"}
                      </td>

                    </tr>
                  ))
                )}
              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}

export default Purchase;
