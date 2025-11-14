import { Outlet } from "react-router";

/**
 * Auth Layout - For login/signup pages
 * No nav, just centered content with gradient background
 */
export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-t">
      <Outlet />
    </div>
  );
}

