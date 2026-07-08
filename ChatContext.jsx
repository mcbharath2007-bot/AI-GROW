import api from "./api.js";

export const register = async (name, email, password) => {
  const { data } = await api.post("/auth/register", { name, email, password });
  return data.data;
};

export const login = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  return data.data;
};

export const logout = async () => {
  try {
    await api.post("/auth/logout");
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
};

export const getProfile = async () => {
  const { data } = await api.get("/auth/profile");
  return data.data;
};

export const updateProfile = async (payload) => {
  const { data } = await api.put("/auth/profile", payload);
  return data.data;
};

export const forgotPassword = async (email) => {
  const { data } = await api.post("/auth/forgot-password", { email });
  return data;
};

export const resetPassword = async (token, password) => {
  const { data } = await api.put(`/auth/reset-password/${token}`, { password });
  return data.data;
};
