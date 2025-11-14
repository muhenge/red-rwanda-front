import { Navigate } from "react-router";
import { useCurrentUser } from "@/hooks/useAuthQuery";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Protected Route - Only accessible when authenticated
 * Redirects to /login if not authenticated
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { data: user, isLoading, isFetching } = useCurrentUser();

  // Show loading only on initial fetch
  if (isLoading || isFetching) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-primary"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If no user or user is null, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
