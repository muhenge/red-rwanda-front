import { useCurrentUser, useLogin, useSignup, useLogout } from "./useAuthQuery";
import type { LoginCredentials, SignupData } from "../services/auth.service";

/**
 * Main authentication hook using React Query
 * Provides a simple interface for authentication operations
 */
export function useAuth() {
  const { data: user, isLoading } = useCurrentUser();
  const loginMutation = useLogin();
  const signupMutation = useSignup();
  const logoutMutation = useLogout();

  const login = async (credentials: LoginCredentials) => {
    try {
      await loginMutation.mutateAsync(credentials);
      return { success: true, user: loginMutation.data?.data };
    } catch (error: unknown) {
      let message = "Login failed";
      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: { data?: { message?: string } };
        };
        message = axiosError.response?.data?.message || "Login failed";
      }
      return {
        success: false,
        error: message,
      };
    }
  };

  const signup = async (data: SignupData) => {
    try {
      await signupMutation.mutateAsync(data);
      return { success: true, user: signupMutation.data?.data };
    } catch (error: unknown) {
      let message = "Signup failed";
      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: { data?: { message?: string; errors?: any } };
        };
        message =
          axiosError.response?.data?.message ||
          JSON.stringify(axiosError.response?.data?.errors) ||
          "Signup failed";
      }
      return {
        success: false,
        error: message,
      };
    }
  };

  const logout = () => {
    logoutMutation.mutate();
  };

  return {
    user: user || null,
    isAuthenticated: !!user,
    isLoading,
    login,
    signup,
    logout,
    isLoginLoading: loginMutation.isPending,
    isSignupLoading: signupMutation.isPending,
  };
}
