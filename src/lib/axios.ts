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

// Request interceptor - Cookies are automatically sent
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Cookies with auth token are automatically sent with requests when withCredentials: true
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
    // If 401, only redirect if trying to access protected resources
    // Don't redirect on login/signup pages or if checking auth status
    if (error.response?.status === 401) {
      const isAuthPage =
        window.location.pathname.includes("/login") ||
        window.location.pathname.includes("/register");
      const isCurrentUserCheck = error.config?.url?.includes("/current_user");

      // If checking current user status, just reject without redirect
      if (isCurrentUserCheck) {
        return Promise.reject(error);
      }

      // Only redirect if not on auth pages
      if (!isAuthPage) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default api;
