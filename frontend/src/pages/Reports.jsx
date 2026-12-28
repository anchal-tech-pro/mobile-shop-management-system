
import { useEffect, useState, useCallback } from "react";

import {
  getOverallReport,
  getInventoryReport,
  getSalesReport,
  getPurchaseReport,
  getMonthlyReport,
} from "../services/reportService";

import "./Reports.css";

function Reports() {
  const today = new Date().toLocaleDateString("en-CA");
  const firstDay = `${today.substring(0, 7)}-01`;

  const [overall, setOverall] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [sales, setSales] = useState(null);
  const [purchases, setPurchases] = useState(null);
  const [monthly, setMonthly] = useState([]);

  const [startDate, setStartDate] = useState(firstDay);
  const [endDate, setEndDate] = useState(today);
  const [year, setYear] = useState(new Date().getFullYear());

  const [loading, setLoading] = useState(true);
  const [dateLoading, setDateLoading] = useState(false);
  const [error, setError] = useState("");

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));

  const loadDateReports = useCallback(async () => {
    if (!startDate || !endDate) {
      setError("Please select both dates.");
      return;
    }

    if (startDate > endDate) {
      setError("Start date cannot be after end date.");
      return;
    }

    try {
      setDateLoading(true);
      setError("");

      const [salesData, purchaseData] = await Promise.all([
        getSalesReport(startDate, endDate),
        getPurchaseReport(startDate, endDate),
      ]);

      setSales(salesData);
      setPurchases(purchaseData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load date-wise reports."
      );
    } finally {
      setDateLoading(false);
    }
  }, [startDate, endDate]);

  const loadSummary = async () => {
    try {
      setLoading(true);
      setError("");

      const [overallData, inventoryData, monthlyData] =
        await Promise.all([
          getOverallReport(),
          getInventoryReport(),
          getMonthlyReport(year),
        ]);

      setOverall(overallData);
      setInventory(inventoryData);

      const monthlyRows = Array.isArray(monthlyData)
        ? monthlyData
        : Array.isArray(monthlyData?.monthlyData)
          ? monthlyData.monthlyData
          : [];

      setMonthly(monthlyRows);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load reports. Please login again if your session expired."
      );
    } finally {
      setLoading(false);
    }
  };

  const refreshReports = async () => {
    await Promise.all([
      loadSummary(),
      loadDateReports(),
    ]);
  };

  useEffect(() => {
    loadSummary();
  }, [year]);

  useEffect(() => {
    loadDateReports();
  }, [loadDateReports]);

  const chartMonths = [
    "Jan", "Feb", "Mar", "Apr",
    "May", "Jun", "Jul", "Aug",
    "Sep", "Oct", "Nov", "Dec",
  ];

  const getMonthValue = (monthName) => {
    const found = monthly.find((item) =>
      String(item.month || "")
        .toLowerCase()
        .startsWith(monthName.toLowerCase())
    );

    return {
      sales: Number(found?.sales || 0),
      purchases: Number(found?.purchases || 0),
    };
  };

  const maxChartValue = Math.max(
    1,
    ...monthly.flatMap((item) => [
      Number(item.sales || 0),
      Number(item.purchases || 0),
    ])
  );

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Monitor your mobile shop business performance.</p>
        </div>

        <button onClick={refreshReports} disabled={loading || dateLoading}>
          {loading || dateLoading ? "Refreshing..." : "Refresh Reports"}
        </button>
      </div>

      {error && <div className="reports-error">{error}</div>}

      {loading ? (
        <div className="reports-loading">Loading Reports...</div>
      ) : (
        <>
          <section className="report-section">
            <h2>Overall Business Summary</h2>

            <div className="report-cards">
              <div className="report-card">
                <span>Total Sales</span>
                <h3>{formatCurrency(overall?.totalSalesAmount)}</h3>
                <small>{overall?.totalSales ?? 0} sales</small>
              </div>

              <div className="report-card">
                <span>Total Purchases</span>
                <h3>{formatCurrency(overall?.totalPurchaseAmount)}</h3>
                <small>{overall?.totalPurchases ?? 0} purchases</small>
              </div>

              <div className="report-card">
                <span>Total Mobiles</span>
                <h3>{inventory?.totalMobiles ?? 0}</h3>
                <small>Different mobile models</small>
              </div>

              <div className="report-card">
                <span>Total Stock</span>
                <h3>{inventory?.totalStock ?? 0}</h3>
                <small>Units available</small>
              </div>

              <div className="report-card">
                <span>Total Customers</span>
                <h3>{overall?.totalCustomers ?? 0}</h3>
              </div>

              <div className="report-card">
                <span>Total Employees</span>
                <h3>{overall?.totalEmployees ?? 0}</h3>
              </div>
            </div>
          </section>

          <section className="report-section">
            <h2>Inventory Alerts</h2>

            <div className="inventory-summary">
              <div>
                <span>Out of Stock</span>
                <strong>{inventory?.outOfStock ?? 0}</strong>
              </div>

              <div>
                <span>Low Stock</span>
                <strong>{inventory?.lowStockCount ?? 0}</strong>
              </div>
            </div>

            <div className="report-table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Mobile ID</th>
                    <th>Brand</th>
                    <th>Model</th>
                    <th>Available Quantity</th>
                  </tr>
                </thead>

                <tbody>
                  {inventory?.lowStockMobiles?.length > 0 ? (
                    inventory.lowStockMobiles.map((mobile) => (
                      <tr key={mobile.mobileId}>
                        <td>{mobile.mobileId}</td>
                        <td>{mobile.brand}</td>
                        <td>{mobile.model}</td>
                        <td className="low-stock-value">
                          {mobile.quantity}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4">No low-stock mobiles found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="report-section">
            <h2>Date-wise Sales & Purchase Report</h2>

            <div className="report-filters">
              <label>
                Start Date
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>

              <label>
                End Date
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </label>

              <button
                onClick={loadDateReports}
                disabled={dateLoading}
              >
                {dateLoading ? "Generating..." : "Generate Report"}
              </button>
            </div>

            <div className="date-report-cards">
              <div className="report-card">
                <span>Sales Amount</span>
                <h3>{formatCurrency(sales?.totalSalesAmount)}</h3>
                <small>
                  {sales?.totalTransactions ?? 0} records
                </small>
              </div>

              <div className="report-card">
                <span>Purchase Amount</span>
                <h3>{formatCurrency(purchases?.totalPurchaseAmount)}</h3>
                <small>
                  {purchases?.totalTransactions ?? 0} records
                </small>
              </div>
            </div>
          </section>

          <section className="report-section">
            <div className="monthly-header">
              <h2>Monthly Business Report</h2>

              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {[2026, 2025, 2024, 2023].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="monthly-chart-container">
              <h3>Monthly Sales vs Purchases</h3>
              <p>Business performance comparison for {year}</p>

              <div className="chart-legend">
                <span>
                  <i className="legend-sales"></i>
                  Sales
                </span>

                <span>
                  <i className="legend-purchases"></i>
                  Purchases
                </span>
              </div>

              <div className="monthly-bar-chart">
                {chartMonths.map((month) => {
                  const values = getMonthValue(month);

                  const salesHeight =
                    (values.sales / maxChartValue) * 100;

                  const purchaseHeight =
                    (values.purchases / maxChartValue) * 100;

                  return (
                    <div className="chart-month" key={month}>
                      <div className="chart-bars">
                        <div
                          className="chart-bar chart-sales"
                          style={{
                            height: `${Math.max(
                              values.sales > 0 ? 2 : 0,
                              salesHeight
                            )}%`,
                          }}
                          title={`Sales: ${formatCurrency(values.sales)}`}
                        ></div>

                        <div
                          className="chart-bar chart-purchases"
                          style={{
                            height: `${Math.max(
                              values.purchases > 0 ? 2 : 0,
                              purchaseHeight
                            )}%`,
                          }}
                          title={`Purchases: ${formatCurrency(
                            values.purchases
                          )}`}
                        ></div>
                      </div>

                      <span className="chart-month-label">
                        {month}
                      </span>
                    </div>
                  );
                })}
              </div>

              {monthly.length === 0 && (
                <p className="chart-empty">
                  No monthly data available for {year}.
                </p>
              )}
            </div>

            <div className="report-table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Sales</th>
                    <th>Purchases</th>
                  </tr>
                </thead>

                <tbody>
                  {monthly.length > 0 ? (
                    monthly.map((item) => (
                      <tr key={item.month}>
                        <td>{item.month}</td>
                        <td>{formatCurrency(item.sales)}</td>
                        <td>{formatCurrency(item.purchases)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3">No monthly data available.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Reports;
