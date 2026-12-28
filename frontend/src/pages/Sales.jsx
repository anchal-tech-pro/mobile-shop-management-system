
import { useEffect, useMemo, useState } from "react";

import {
  getAllSales,
  createSale,
  updateSale,
  deleteSale,
} from "../services/salesService";

import { getAllCustomers } from "../services/customerService";
import { getAllMobiles } from "../services/mobileService";

import "./Sales.css";

const initialForm = {
  customerId: "",
  mobileId: "",
  quantity: 1,
  sellingPrice: "",
  paymentMethod: "CASH",
  invoiceNumber: "",
};

function Sales() {
  const [customers, setCustomers] = useState([]);
  const [mobiles, setMobiles] = useState([]);
  const [sales, setSales] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [editingSale, setEditingSale] = useState(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load all required data
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [customerData, mobileData, salesData] =
        await Promise.all([
          getAllCustomers(),
          getAllMobiles(),
          getAllSales(),
        ]);

      setCustomers(customerData);
      setMobiles(mobileData);
      setSales(salesData);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load sales data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Selected mobile
  const selectedMobile = mobiles.find(
    (mobile) => String(mobile.id) === form.mobileId
  );

  // Calculate available stock while editing
  const availableStock = selectedMobile
    ? Number(selectedMobile.quantity) +
      (
        editingSale &&
        String(editingSale.mobileId) === form.mobileId
          ? Number(editingSale.quantity)
          : 0
      )
    : 0;

  // Calculate total
  const totalAmount =
    Number(form.quantity || 0) *
    Number(form.sellingPrice || 0);

  // Search sales
  const filteredSales = useMemo(() => {
    const keyword = search.toLowerCase();

    return sales.filter((sale) =>
      [
        sale.invoiceNumber,
        sale.customerName,
        sale.mobileBrand,
        sale.mobileModel,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(keyword)
        )
    );
  }, [sales, search]);

  // Handle form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  // Reset form
  const resetForm = () => {
    setForm(initialForm);
    setEditingSale(null);
    setError("");
  };

  // Create or update sale
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.customerId || !form.mobileId) {
      setError("Please select customer and mobile.");
      return;
    }

    if (
      !Number.isInteger(Number(form.quantity)) ||
      Number(form.quantity) <= 0
    ) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    if (
      !Number.isFinite(Number(form.sellingPrice)) ||
      Number(form.sellingPrice) <= 0
    ) {
      setError("Selling price must be greater than zero.");
      return;
    }

    if (!selectedMobile || Number(form.quantity) > availableStock) {
      setError("Insufficient mobile stock.");
      return;
    }

    const saleData = {
      customer: {
        id: Number(form.customerId),
      },
      mobile: {
        id: Number(form.mobileId),
      },
      quantity: Number(form.quantity),
      sellingPrice: Number(form.sellingPrice),
      paymentMethod: form.paymentMethod,
      invoiceNumber: form.invoiceNumber.trim() || null,
    };

    try {
      setSaving(true);

      if (editingSale) {
        await updateSale(editingSale.saleId, saleData);

        setMessage(
          "Sale updated successfully! Inventory stock adjusted."
        );
      } else {
        await createSale(saleData);

        setMessage(
          "Sale created successfully! Inventory stock updated."
        );
      }

      resetForm();
      await loadData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save sale."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit sale
  const handleEdit = (sale) => {
    setEditingSale(sale);

    setForm({
      customerId: String(sale.customerId),
      mobileId: String(sale.mobileId),
      quantity: sale.quantity,
      sellingPrice: String(sale.sellingPrice),
      paymentMethod: sale.paymentMethod || "CASH",
      invoiceNumber: sale.invoiceNumber || "",
    });

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete sale
  const handleDelete = async (sale) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete invoice ${sale.invoiceNumber || sale.saleId}? The sold quantity will be returned to inventory.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await deleteSale(sale.saleId);

      if (editingSale?.saleId === sale.saleId) {
        resetForm();
      }

      setMessage(
        "Sale deleted successfully! Stock returned to inventory."
      );

      await loadData();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete sale."
      );
    }
  };

  // Currency formatter
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(Number(amount || 0));

  if (loading) {
    return (
      <div className="sales-page">
        Loading sales data...
      </div>
    );
  }

  return (
    <div className="sales-page">

      {/* Header */}
      <div className="sales-header">
        <div>
          <h1>Sales Management</h1>
          <p>Create, update and manage sales history.</p>
        </div>

        <button
          onClick={loadData}
          className="sales-refresh"
          disabled={saving}
        >
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="sales-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="sales-alert success">
          {message}
        </div>
      )}

      {/* Sale Form */}
      <section className="sales-card">

        <h2>
          {editingSale ? "Update Sale" : "Create New Sale"}
        </h2>

        <form onSubmit={handleSubmit}>

          <div className="sales-form-grid">

            {/* Customer */}
            <div className="sales-field">
              <label>Customer</label>

              <select
                name="customerId"
                value={form.customerId}
                onChange={handleChange}
                required
              >
                <option value="">Select Customer</option>

                {customers.map((customer) => (
                  <option
                    key={customer.id}
                    value={customer.id}
                  >
                    {customer.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Mobile */}
            <div className="sales-field">
              <label>Mobile</label>

              <select
                name="mobileId"
                value={form.mobileId}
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
                    {" - Stock: "}
                    {mobile.quantity}
                  </option>
                ))}
              </select>
            </div>

            {/* Available Stock */}
            <div className="sales-field">
              <label>Available Stock</label>

              <input
                value={
                  selectedMobile ? availableStock : ""
                }
                placeholder="Select mobile first"
                readOnly
              />
            </div>

            {/* Quantity */}
            <div className="sales-field">
              <label>Quantity</label>

              <input
                type="number"
                name="quantity"
                min="1"
                max={selectedMobile ? availableStock : undefined}
                step="1"
                value={form.quantity}
                onChange={handleChange}
                required
              />
            </div>

            {/* Selling Price */}
            <div className="sales-field">
              <label>Selling Price (₹)</label>

              <input
                type="number"
                name="sellingPrice"
                min="0.01"
                step="0.01"
                value={form.sellingPrice}
                onChange={handleChange}
                placeholder="Enter selling price"
                required
              />
            </div>

            {/* Payment */}
            <div className="sales-field">
              <label>Payment Method</label>

              <select
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={handleChange}
              >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
                <option value="BANK_TRANSFER">
                  Bank Transfer
                </option>
              </select>
            </div>

            {/* Invoice */}
            <div className="sales-field">
              <label>Invoice Number</label>

              <input
                type="text"
                name="invoiceNumber"
                value={form.invoiceNumber}
                onChange={handleChange}
                placeholder="Enter invoice number"
                maxLength="100"
              />
            </div>

          </div>

          {/* Total */}
          <div className="sales-total">
            <span>Total Amount</span>
            <strong>{formatCurrency(totalAmount)}</strong>
          </div>

          {/* Buttons */}
          <div className="sales-form-actions">

            <button
              type="submit"
              className="sales-submit"
              disabled={saving}
            >
              {saving
                ? "Processing..."
                : editingSale
                  ? "Update Sale"
                  : "Complete Sale"}
            </button>

            {editingSale && (
              <button
                type="button"
                className="sales-refresh"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel Edit
              </button>
            )}

          </div>

        </form>
      </section>

      {/* Sales History */}
      <section className="sales-card">

        <div className="sales-history-header">
          <h2>Sales History</h2>

          <input
            type="search"
            placeholder="Search invoice, customer or mobile..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <div className="sales-table-wrapper">

          <table className="sales-table">

            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Mobile</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredSales.length === 0 ? (
                <tr>
                  <td
                    colSpan="9"
                    className="sales-empty"
                  >
                    No sales records found.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.saleId}>

                    <td>
                      {sale.invoiceNumber || "-"}
                    </td>

                    <td>{sale.customerName}</td>

                    <td>
                      {sale.mobileBrand} {sale.mobileModel}
                    </td>

                    <td>{sale.quantity}</td>

                    <td>
                      {formatCurrency(sale.sellingPrice)}
                    </td>

                    <td>
                      {formatCurrency(sale.totalAmount)}
                    </td>

                    <td>
                      {sale.paymentMethod || "-"}
                    </td>

                    <td>
                      {sale.saleDate
                        ? new Date(
                            sale.saleDate
                          ).toLocaleDateString("en-IN")
                        : "-"}
                    </td>

                    <td>
                      <div className="sales-action-buttons">

                        <button
                          type="button"
                          className="sales-edit-btn"
                          onClick={() => handleEdit(sale)}
                          disabled={saving}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="sales-delete-btn"
                          onClick={() => handleDelete(sale)}
                          disabled={saving}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}

export default Sales;
