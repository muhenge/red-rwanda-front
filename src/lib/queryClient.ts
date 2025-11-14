import { QueryClient } from "@tanstack/react-query";

/**
 * Global Query Client Configuration
 * This instance can be imported and used anywhere in the application
 *
 * Authentication uses HTTP-only cookies:
 * - Cookies are automatically sent with every request (withCredentials: true)
 * - Server sets/clears cookies on login/logout
 * - No localStorage needed - more secure!
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false, // Don't retry failed queries
      retryOnMount: false, // Don't retry when component mounts
      refetchOnWindowFocus: false, // Don't refetch on window focus
      refetchOnReconnect: false, // Don't refetch on reconnect
      refetchOnMount: false, // Don't refetch on mount
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    },
    mutations: {
      retry: 0,
    },
  },
});

/**
 * Invalidate authentication queries
 * Call this after login/logout to refresh auth state
 */
export function invalidateAuth() {
  queryClient.invalidateQueries({ queryKey: ["auth"] });
}

/**
 * Clear all queries from cache
 * Useful for logout - clears React Query cache
 * Note: HTTP-only cookie is cleared by the server
 */
export function clearAllQueries() {
  queryClient.clear();
}

/**
 * Set user data in cache
 * Used after login/signup to update cache with user data
 */
export function setUserInCache(user: unknown) {
  queryClient.setQueryData(["auth", "currentUser"], user);
}

/**
 * Remove user data from cache
 * Used during logout to clear user from React Query cache
 */
export function removeUserFromCache() {
  queryClient.removeQueries({ queryKey: ["auth", "currentUser"] });
}
