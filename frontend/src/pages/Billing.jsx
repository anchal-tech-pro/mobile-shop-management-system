
import { useEffect, useMemo, useState } from "react";
import { getAllSales } from "../services/salesService";
import "./Billing.css";

function Billing() {
  const [sales, setSales] = useState([]);
  const [selectedSaleId, setSelectedSaleId] = useState("");
  const [search, setSearch] = useState("");
  const [gstRate, setGstRate] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllSales();

      const records = Array.isArray(data) ? data : [];

      setSales(records);

      if (records.length > 0) {
        setSelectedSaleId(String(records[0].saleId));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load invoice records."
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return sales.filter((sale) =>
      [
        sale.invoiceNumber,
        sale.customerName,
        sale.mobileBrand,
        sale.mobileModel
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(keyword)
        )
    );
  }, [sales, search]);

  const selectedSale = sales.find(
    (sale) => String(sale.saleId) === selectedSaleId
  );

  const calculations = useMemo(() => {
    const subtotal = Number(selectedSale?.totalAmount || 0);

    const safeDiscount = Math.min(
      Math.max(Number(discount) || 0, 0),
      subtotal
    );

    const taxableAmount = subtotal - safeDiscount;

    const safeGstRate = Math.max(
      Number(gstRate) || 0,
      0
    );

    const gstAmount = taxableAmount * safeGstRate / 100;

    const grandTotal = taxableAmount + gstAmount;

    return {
      subtotal,
      discount: safeDiscount,
      taxableAmount,
      gstAmount,
      grandTotal
    };
  }, [selectedSale, discount, gstRate]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR"
    }).format(Number(amount || 0));

  const handlePrint = () => {
    if (!selectedSale) {
      alert("Please select an invoice first.");
      return;
    }

    window.print();
  };

  return (
    <div className="billing-page">

      <div className="billing-header">
        <div>
          <h1>Billing Management</h1>
          <p>Manage invoices and generate customer bills.</p>
        </div>

        <button
          className="billing-refresh"
          onClick={loadInvoices}
        >
          Refresh Invoices
        </button>
      </div>

      {error && (
        <div className="billing-error">
          {error}
        </div>
      )}

      <div className="billing-summary">
        <div className="billing-summary-card">
          <span>Total Invoices</span>
          <h2>{sales.length}</h2>
        </div>

        <div className="billing-summary-card">
          <span>Selected Invoice</span>
          <h2>
            {selectedSale ? selectedSale.invoiceNumber : "-"}
          </h2>
        </div>

        <div className="billing-summary-card">
          <span>Invoice Amount</span>
          <h2>
            {formatCurrency(selectedSale?.totalAmount)}
          </h2>
        </div>
      </div>

      <div className="billing-layout">

        <section className="billing-history">

          <h2>Invoice History</h2>

          <input
            type="text"
            placeholder="Search invoice or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p>Loading invoices...</p>
          ) : filteredSales.length === 0 ? (
            <p className="billing-empty">
              No invoices found.
            </p>
          ) : (
            <div className="billing-invoice-list">

              {filteredSales.map((sale) => (
                <button
                  key={sale.saleId}
                  className={
                    String(sale.saleId) === selectedSaleId
                      ? "billing-invoice-item active"
                      : "billing-invoice-item"
                  }
                  onClick={() => {
                    setSelectedSaleId(String(sale.saleId));
                    setDiscount(0);
                    setGstRate(0);
                  }}
                >
                  <strong>{sale.invoiceNumber}</strong>

                  <span>{sale.customerName || "Customer"}</span>

                  <span>
                    {formatCurrency(sale.totalAmount)}
                  </span>
                </button>
              ))}

            </div>
          )}

        </section>

        <section className="billing-details">

          {!selectedSale ? (
            <div className="billing-empty">
              Select an invoice to view details.
            </div>
          ) : (
            <>
              <div className="billing-controls">
                <div>
                  <label>GST Rate (%)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={gstRate}
                    onChange={(e) =>
                      setGstRate(e.target.value)
                    }
                  />
                </div>

                <div>
                  <label>Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={discount}
                    onChange={(e) =>
                      setDiscount(e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="invoice-paper" id="print-invoice">

                <div className="invoice-heading">
                  <div>
                    <h2>MOBILE SHOP</h2>
                    <p>Mobile Sales & Services</p>
                  </div>

                  <div>
                    <h1>TAX INVOICE</h1>
                    <strong>
                      {selectedSale.invoiceNumber}
                    </strong>
                  </div>
                </div>

                <hr />

                <div className="invoice-info">
                  <div>
                    <h3>Bill To</h3>
                    <p>
                      {selectedSale.customerName || "Customer"}
                    </p>
                    <p>Customer ID: {selectedSale.customerId}</p>
                  </div>

                  <div>
                    <h3>Invoice Details</h3>
                    <p>
                      Invoice: {selectedSale.invoiceNumber}
                    </p>
                    <p>
                      Date: {selectedSale.saleDate
                        ? new Date(selectedSale.saleDate)
                            .toLocaleDateString("en-IN")
                        : "Not available"}
                    </p>
                    <p>
                      Payment: {selectedSale.paymentMethod || "-"}
                    </p>
                  </div>
                </div>

                <table className="invoice-table">
                  <thead>
                    <tr>
                      <th>Mobile</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    <tr>
                      <td>
                        {selectedSale.mobileBrand}{" "}
                        {selectedSale.mobileModel}
                      </td>
                      <td>{selectedSale.quantity}</td>
                      <td>
                        {formatCurrency(selectedSale.sellingPrice)}
                      </td>
                      <td>
                        {formatCurrency(selectedSale.totalAmount)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="invoice-total">

                  <div>
                    <span>Subtotal</span>
                    <strong>
                      {formatCurrency(calculations.subtotal)}
                    </strong>
                  </div>

                  <div>
                    <span>Discount</span>
                    <strong>
                      - {formatCurrency(calculations.discount)}
                    </strong>
                  </div>

                  <div>
                    <span>Taxable Amount</span>
                    <strong>
                      {formatCurrency(calculations.taxableAmount)}
                    </strong>
                  </div>

                  <div>
                    <span>GST ({Number(gstRate) || 0}%)</span>
                    <strong>
                      {formatCurrency(calculations.gstAmount)}
                    </strong>
                  </div>

                  <div className="grand-total">
                    <span>Grand Total</span>
                    <strong>
                      {formatCurrency(calculations.grandTotal)}
                    </strong>
                  </div>

                </div>

                <div className="invoice-footer">
                  <p>Thank you for your purchase!</p>
                  <small>Computer generated invoice.</small>
                </div>

              </div>

              <button
                className="billing-print-button"
                onClick={handlePrint}
              >
                Print Invoice / Save as PDF
              </button>

            </>
          )}

        </section>

      </div>
    </div>
  );
}

export default Billing;
