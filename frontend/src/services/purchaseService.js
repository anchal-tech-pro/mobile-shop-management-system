
import api from "./api";

// Get all purchases
export const getAllPurchases = async () => {
  const response = await api.get("/purchases");
  return response.data;
};

// Get purchase by ID
export const getPurchaseById = async (id) => {
  const response = await api.get(`/purchases/${id}`);
  return response.data;
};

// Create new purchase
export const addPurchase = async (purchaseData) => {
  const response = await api.post("/purchases", null, {
    params: {
      supplierId: purchaseData.supplierId,
      mobileId: purchaseData.mobileId,
      quantity: purchaseData.quantity,
      purchasePrice: purchaseData.purchasePrice,
      notes: purchaseData.notes || ""
    }
  });

  return response.data;
};

// Get purchases by supplier
export const getPurchasesBySupplier = async (supplierId) => {
  const response = await api.get(
    `/purchases/supplier/${supplierId}`
  );

  return response.data;
};

// Get purchases by mobile
export const getPurchasesByMobile = async (mobileId) => {
  const response = await api.get(
    `/purchases/mobile/${mobileId}`
  );

  return response.data;
};
