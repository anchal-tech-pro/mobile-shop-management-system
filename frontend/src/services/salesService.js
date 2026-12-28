
import api from "./api";

// Get all sales
export const getAllSales = async () => {
  const response = await api.get("/sales");
  return response.data;
};

// Get sale by ID
export const getSaleById = async (id) => {
  const response = await api.get(`/sales/${id}`);
  return response.data;
};

// Create new sale
export const createSale = async (saleData) => {
  const response = await api.post("/sales", saleData);
  return response.data;
};

// Update existing sale
export const updateSale = async (id, saleData) => {
  const response = await api.put(`/sales/${id}`, saleData);
  return response.data;
};

// Delete sale
export const deleteSale = async (id) => {
  const response = await api.delete(`/sales/${id}`);
  return response.data;
};

// Get sales by customer
export const getSalesByCustomer = async (customerId) => {
  const response = await api.get(`/sales/customer/${customerId}`);
  return response.data;
};

// Get sales by mobile
export const getSalesByMobile = async (mobileId) => {
  const response = await api.get(`/sales/mobile/${mobileId}`);
  return response.data;
};
