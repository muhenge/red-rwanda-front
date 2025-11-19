import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import {
  clearAllQueries,
  removeUserFromCache,
  queryClient,
} from "../lib/queryClient";
import authService, {
  type LoginCredentials,
  type SignupData,
} from "../services/auth.service";

/**
 * Query key for current user
 */
export const AUTH_KEYS = {
  currentUser: ["auth", "currentUser"] as const,
};

/**
 * Hook to get current authenticated user
 * Cookie is automatically sent with the request
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: AUTH_KEYS.currentUser,
    queryFn: async () => {
      try {
        return await authService.getCurrentUser();
      } catch (error) {
        // If 401, user is not authenticated - return null instead of throwing
        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as { response?: { status?: number } };
          if (axiosError.response?.status === 401) {
            return null;
          }
        }
        throw error;
      }
    },
    retry: false,
    retryOnMount: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });
}

/**
 * Hook to handle login mutation
 * Server will set HTTP-only cookie automatically
 */
export function useLogin() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      authService.login(credentials),
    onSuccess: async () => {
      // Invalidate the user query to trigger a re-fetch
      await queryClient.invalidateQueries({ queryKey: AUTH_KEYS.currentUser });
      // Navigate after the query has been invalidated
      navigate("/");
    },
    onError: (error: unknown) => {
      console.error("Login failed:", error);
    },
  });
}

/**
 * Hook to handle signup mutation
 * Server will set HTTP-only cookie automatically
 */
export function useSignup() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: SignupData) => authService.signup(data),
    onSuccess: async () => {
      // Invalidate the user query to trigger a re-fetch
      await queryClient.invalidateQueries({ queryKey: AUTH_KEYS.currentUser });
      // Navigate to onboarding page after invalidation
      navigate("/onboarding");
    },
    onError: (error: unknown) => {
      console.error("Signup failed:", error);
    },
  });
}

/**
 * Hook to handle logout
 * Calls server to clear HTTP-only cookie
 */
export function useLogout() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      // Remove user from cache first
      removeUserFromCache();
      // Clear all queries from cache
      clearAllQueries();
      // Navigate to login
      navigate("/login");
    },
    onError: () => {
      // Even if logout fails on server, clear local cache and redirect
      removeUserFromCache();
      clearAllQueries();
      navigate("/login");
    },
  });
}

/**
 * Hook to check if user is authenticated
 * Based on whether we can fetch current user successfully
 */
export function useIsAuthenticated() {
  const { data: user, isLoading, isError } = useCurrentUser();
  return {
    isAuthenticated: !!user && !isError,
    isLoading,
    user,
  };
}
