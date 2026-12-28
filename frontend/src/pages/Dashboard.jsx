
import { useCallback, useEffect, useState } from "react";

import DashboardCard from "../components/DashboardCard";

import {
  getOverallReport,
  getInventoryReport,
  getMonthlyReport,
} from "../services/reportService";

import { getAllSales } from "../services/salesService";
import { getAllPurchases } from "../services/purchaseService";

import "./Dashboard.css";

const currentYear = new Date().getFullYear();

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      getOverallReport(),
      getInventoryReport(),
      getMonthlyReport(currentYear),
      getAllSales(),
      getAllPurchases(),
    ]);

    const [
      summaryResult,
      inventoryResult,
      monthlyResult,
      salesResult,
      purchasesResult,
    ] = results;

    let failedRequests = 0;

    if (summaryResult.status === "fulfilled") {
      setSummary(summaryResult.value);
    } else {
      failedRequests++;
    }

    if (inventoryResult.status === "fulfilled") {
      setInventory(inventoryResult.value);
    } else {
      failedRequests++;
    }

    if (monthlyResult.status === "fulfilled") {
      const data = monthlyResult.value;

      setMonthly(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.monthlyData)
            ? data.monthlyData
            : []
      );
    } else {
      failedRequests++;
    }

    if (salesResult.status === "fulfilled") {
      const data = salesResult.value;
      setSales(Array.isArray(data) ? data : []);
    } else {
      failedRequests++;
    }

    if (purchasesResult.status === "fulfilled") {
      const data = purchasesResult.value;
      setPurchases(Array.isArray(data) ? data : []);
    } else {
      failedRequests++;
    }

    if (failedRequests > 0) {
      setError(
        `${failedRequests} dashboard request(s) failed. Please refresh or login again if your session expired.`
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = [
    {
      title: "Total Mobiles",
      value: summary?.totalMobiles ?? 0,
      icon: "📱",
      color: "blue",
    },
    {
      title: "Total Stock",
      value: summary?.totalStock ?? 0,
      icon: "📦",
      color: "cyan",
    },
    {
      title: "Total Customers",
      value: summary?.totalCustomers ?? 0,
      icon: "👥",
      color: "green",
    },
    {
      title: "Total Employees",
      value: summary?.totalEmployees ?? 0,
      icon: "🧑‍💼",
      color: "orange",
    },
    {
      title: "Total Sales",
      value: formatCurrency(summary?.totalSalesAmount),
      icon: "💰",
      color: "purple",
    },
    {
      title: "Total Purchases",
      value: formatCurrency(summary?.totalPurchaseAmount),
      icon: "🛒",
      color: "pink",
    },
    {
      title: "Total Sales Orders",
      value: summary?.totalSales ?? 0,
      icon: "🧾",
      color: "indigo",
    },
    {
      title: "Low Stock Items",
      value: summary?.lowStockCount ?? 0,
      icon: "⚠️",
      color: "red",
    },
  ];

  const recentSales = [...sales]
    .sort((a, b) => {
      const dateA = new Date(a.saleDate || 0).getTime();
      const dateB = new Date(b.saleDate || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, 5);

  const recentPurchases = [...purchases]
    .sort((a, b) => {
      const dateA = new Date(a.purchaseDate || 0).getTime();
      const dateB = new Date(b.purchaseDate || 0).getTime();
      return dateB - dateA;
    })
    .slice(0, 5);

  const monthlyMaximum = Math.max(
    1,
    ...monthly.map((item) =>
      Math.max(
        Number(item.sales) || 0,
        Number(item.purchases) || 0
      )
    )
  );

  return (
    <div className="dashboard dashboard-page">

      {/* Dashboard Header */}
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Welcome to your Mobile Shop Management System.
            Here's your business summary.
          </p>
        </div>

        <button
          className="dashboard-refresh-btn"
          onClick={loadDashboard}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh Data"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <section className="dashboard-stats-section">
        <div className="dashboard-section-heading">
          <h2>Business Summary</h2>
          <span>Live database statistics</span>
        </div>

        <div className="dashboard-grid">
          {stats.map((item) => (
            <DashboardCard
              key={item.title}
              title={item.title}
              value={loading && !summary ? "..." : item.value}
              icon={item.icon}
              color={item.color}
            />
          ))}
        </div>
      </section>

      {/* Monthly Chart */}
      <section className="dashboard-panel dashboard-monthly-panel">
        <div className="dashboard-section-heading">
          <div>
            <h2>Monthly Business Overview</h2>
            <p>Sales vs Purchases - {currentYear}</p>
          </div>
        </div>

        <div className="dashboard-chart-legend">
          <span>
            <i className="legend-sales"></i>
            Sales
          </span>

          <span>
            <i className="legend-purchases"></i>
            Purchases
          </span>
        </div>

        {monthly.length === 0 ? (
          <p className="dashboard-empty">
            {loading
              ? "Loading monthly report..."
              : "No monthly report data available."}
          </p>
        ) : (
          <div className="dashboard-monthly-chart">
            {monthly.map((item, index) => {
              const salesValue = Number(item.sales) || 0;
              const purchaseValue = Number(item.purchases) || 0;

              return (
                <div
                  className="dashboard-chart-column"
                  key={item.month || index}
                >
                  <div className="dashboard-chart-bars">
                    <div
                      className="dashboard-chart-bar sales-bar"
                      style={{
                        height: `${(salesValue / monthlyMaximum) * 100}%`,
                      }}
                      title={`Sales: ${formatCurrency(salesValue)}`}
                    />

                    <div
                      className="dashboard-chart-bar purchase-bar"
                      style={{
                        height: `${(purchaseValue / monthlyMaximum) * 100}%`,
                      }}
                      title={`Purchases: ${formatCurrency(purchaseValue)}`}
                    />
                  </div>

                  <span className="dashboard-chart-month">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Activities */}
      <div className="dashboard-activity-grid">

        {/* Recent Sales */}
        <section className="dashboard-panel">
          <div className="dashboard-section-heading">
            <h2>Recent Sales</h2>
            <span>{sales.length} total</span>
          </div>

          {loading && sales.length === 0 ? (
            <p className="dashboard-empty">Loading sales...</p>
          ) : recentSales.length === 0 ? (
            <p className="dashboard-empty">
              No sales records available yet.
            </p>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {recentSales.map((sale, index) => (
                    <tr key={sale.saleId ?? sale.id ?? index}>
                      <td>
                        {sale.invoiceNumber || "N/A"}
                      </td>

                      <td>
                        {sale.customerName || "N/A"}
                      </td>

                      <td>
                        {formatCurrency(sale.totalAmount)}
                      </td>

                      <td>
                        {formatDate(sale.saleDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Purchases */}
        <section className="dashboard-panel">
          <div className="dashboard-section-heading">
            <h2>Recent Purchases</h2>
            <span>{purchases.length} total</span>
          </div>

          {loading && purchases.length === 0 ? (
            <p className="dashboard-empty">Loading purchases...</p>
          ) : recentPurchases.length === 0 ? (
            <p className="dashboard-empty">
              No purchase records available yet.
            </p>
          ) : (
            <div className="dashboard-table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {recentPurchases.map((purchase, index) => (
                    <tr
                      key={
                        purchase.purchaseId ??
                        purchase.id ??
                        index
                      }
                    >
                      <td>
                        {[
                          purchase.mobileBrand || purchase.brand,
                          purchase.mobileModel || purchase.model,
                        ]
                          .filter(Boolean)
                          .join(" ") || "N/A"}
                      </td>

                      <td>{purchase.quantity ?? 0}</td>

                      <td>
                        {formatCurrency(purchase.totalAmount)}
                      </td>

                      <td>
                        {formatDate(purchase.purchaseDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>

      {/* Inventory Overview */}
      <section className="dashboard-panel dashboard-inventory-panel">
        <div className="dashboard-section-heading">
          <div>
            <h2>Inventory Overview</h2>
            <p>Products that need stock attention</p>
          </div>

          <span className="dashboard-alert-count">
            {inventory?.lowStockCount ?? 0} Alerts
          </span>
        </div>

        <div className="dashboard-inventory-summary">
          <div>
            <span>Total Products</span>
            <strong>{inventory?.totalMobiles ?? 0}</strong>
          </div>

          <div>
            <span>Total Stock Units</span>
            <strong>{inventory?.totalStock ?? 0}</strong>
          </div>

          <div>
            <span>Out of Stock</span>
            <strong>{inventory?.outOfStock ?? 0}</strong>
          </div>

          <div>
            <span>Low Stock</span>
            <strong>{inventory?.lowStockCount ?? 0}</strong>
          </div>
        </div>

        <div className="dashboard-low-stock-list">
          <h3>Low Stock Products</h3>

          {!inventory?.lowStockMobiles?.length ? (
            <p className="dashboard-empty">
              {loading
                ? "Loading inventory..."
                : "No low-stock products found."}
            </p>
          ) : (
            inventory.lowStockMobiles.map((mobile) => (
              <div
                className="dashboard-low-stock-item"
                key={mobile.mobileId}
              >
                <div>
                  <strong>
                    {mobile.brand} {mobile.model}
                  </strong>

                  <span>Mobile Inventory</span>
                </div>

                <span
                  className={
                    mobile.quantity === 0
                      ? "stock-out"
                      : "stock-low"
                  }
                >
                  {mobile.quantity === 0
                    ? "Out of Stock"
                    : `${mobile.quantity} units left`}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

    </div>
  );
}

export default Dashboard;
