import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { setUserInCache, clearAllQueries } from "../lib/queryClient";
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
    queryFn: authService.getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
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
    onSuccess: (data) => {
      // Update current user in cache
      // Cookie is automatically set by the server
      setUserInCache(data.data);
      // Navigate to home page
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
    onSuccess: (data) => {
      // Update current user in cache
      // Cookie is automatically set by the server
      setUserInCache(data.data);
      // Navigate to home page
      navigate("/");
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
      // Clear all queries from cache
      clearAllQueries();
      // Navigate to login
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
