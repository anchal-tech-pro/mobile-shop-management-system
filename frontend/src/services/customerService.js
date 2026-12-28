
import api from "./api";

// Get all customers
export const getAllCustomers = async () => {
  const response = await api.get("/customers");
  return response.data;
};

// Get customer by ID
export const getCustomerById = async (id) => {
  const response = await api.get(`/customers/${id}`);
  return response.data;
};

// Add new customer
export const addCustomer = async (customerData) => {
  const response = await api.post("/customers", customerData);
  return response.data;
};

// Update customer
export const updateCustomer = async (id, customerData) => {
  const response = await api.put(`/customers/${id}`, customerData);
  return response.data;
};

// Delete customer
export const deleteCustomer = async (id) => {
  const response = await api.delete(`/customers/${id}`);
  return response.data;
};
