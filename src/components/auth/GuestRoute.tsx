import { Navigate } from "react-router";
import { useCurrentUser } from "@/hooks/useAuthQuery";

interface GuestRouteProps {
  children: React.ReactNode;
}

/**
 * Guest Route - Only accessible when NOT authenticated
 * Redirects to / (home) if already authenticated
 */
export function GuestRoute({ children }: GuestRouteProps) {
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

  // If user exists and is not null, redirect to home
  if (user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
