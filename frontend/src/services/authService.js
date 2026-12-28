import api from "./api";

// Login user
export const loginUser = async (loginData) => {
  const response = await api.post("/auth/login", loginData);

  const data = response.data;

  // Save JWT token
  localStorage.setItem("token", data.token);

  // Save logged-in user details
  const user = {
    userId: data.userId,
    name: data.name,
    email: data.email,
    role: data.role,
  };

  localStorage.setItem("user", JSON.stringify(user));

  return data;
};

// Get saved JWT token
export const getToken = () => {
  return localStorage.getItem("token");
};

// Get logged-in user details
export const getCurrentUser = () => {
  const user = localStorage.getItem("user");

  return user ? JSON.parse(user) : null;
};

// Logout user
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
// Save authentication data
export const saveAuthData = (loginResponse) => {
  localStorage.setItem("token", loginResponse.token);

  const user = {
    userId: loginResponse.userId,
    name: loginResponse.name,
    email: loginResponse.email,
    role: loginResponse.role,
  };

  localStorage.setItem("user", JSON.stringify(user));
};