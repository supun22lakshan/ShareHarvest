import axios from "axios";

const defaultBaseUrl = import.meta.env.DEV ? "http://localhost:5001/api" : "/api";
const api = axios.create({
  baseURL: import.meta.env.DEV ? (import.meta.env.VITE_API_URL || defaultBaseUrl) : "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
  withCredentials: true,
});

// Authentication is carried by the HttpOnly session cookie, never JavaScript storage.

export const getDonations = () => api.get("/donations");
export const getMyDonations = () => api.get("/donations/mine");
export const getDonationById = (id) => api.get(`/donations/${id}`);
export const createDonation = (data) => api.post("/donations", data);
export const updateDonation = (id, data) => api.put(`/donations/${id}`, data);
export const deleteDonation = (id) => api.delete(`/donations/${id}`);
export const updateDonationStatus = (id, status) => api.patch(`/donations/${id}/status`, { status });
export const getDonationStats = () => api.get("/donations/stats/summary");
export const createProviderReport = (data) => api.post("/reports", data);
export const getApiError = (error, fallback = "Something went wrong. Please try again.") =>
  error.response?.data?.message || (error.code === "ECONNABORTED" ? "The server took too long to respond." : fallback);

export default api;
