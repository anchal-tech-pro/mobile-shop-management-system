
import api from "./api";

// Overall business summary
export const getOverallReport = async () => {
  const response = await api.get("/reports/overall");
  return response.data;
};

// Inventory and low-stock report
export const getInventoryReport = async () => {
  const response = await api.get("/reports/inventory");
  return response.data;
};

// Sales report by date range
export const getSalesReport = async (startDate, endDate) => {
  const response = await api.get("/reports/sales", {
    params: { startDate, endDate },
  });
  return response.data;
};

// Purchase report by date range
export const getPurchaseReport = async (startDate, endDate) => {
  const response = await api.get("/reports/purchases", {
    params: { startDate, endDate },
  });
  return response.data;
};

// Monthly sales and purchase report
export const getMonthlyReport = async (year) => {
  const response = await api.get("/reports/monthly", {
    params: { year },
  });
  return response.data;
};
