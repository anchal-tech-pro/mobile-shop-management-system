
import api from "./api";

// Get all mobiles
export const getAllMobiles = async () => {
  const response = await api.get("/mobiles");
  return response.data;
};

// Get mobile by ID
export const getMobileById = async (id) => {
  const response = await api.get(`/mobiles/${id}`);
  return response.data;
};

// Add new mobile
export const addMobile = async (mobileData) => {
  const response = await api.post("/mobiles", mobileData);
  return response.data;
};

// Update mobile
export const updateMobile = async (id, mobileData) => {
  const response = await api.put(`/mobiles/${id}`, mobileData);
  return response.data;
};

// Delete mobile
export const deleteMobile = async (id) => {
  const response = await api.delete(`/mobiles/${id}`);
  return response.data;
};

// Search mobiles by brand
export const searchMobiles = async (brand) => {
  const response = await api.get("/mobiles/search", {
    params: { brand },
  });
  return response.data;
};

// Get low-stock mobiles
export const getLowStockMobiles = async (threshold = 5) => {
  const response = await api.get("/mobiles/low-stock", {
    params: { threshold },
  });
  return response.data;
};
