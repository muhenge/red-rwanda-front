import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

// Get base URL from environment variables or use default
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

// Create axios instance
export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // IMPORTANT: Send cookies with every request
});

// Request interceptor - No need to manually add token
// The browser automatically includes HTTP-only cookies
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Cookies are automatically sent with requests when withCredentials: true
    // No need to manually add Authorization header
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => {
    // Token is automatically stored in HTTP-only cookie by the server
    // Browser handles cookie storage automatically
    return response;
  },
  async (error: AxiosError) => {
    // If 401, redirect to login (cookie is invalid/expired)
    if (error.response?.status === 401) {
      // Only redirect if not already on login/signup page
      if (
        !window.location.pathname.includes("/login") &&
        !window.location.pathname.includes("/signup")
      ) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default api;
