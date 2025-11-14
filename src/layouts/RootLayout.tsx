import { Outlet, useLocation } from "react-router";
import Nav from "../components/web/Nav";
import { useCurrentUser } from "../hooks/useAuthQuery";

export default function RootLayout() {
  const location = useLocation();
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  // Only fetch user if not on auth pages
  const { data: user, isLoading } = useCurrentUser();

  // Don't show loading on auth pages
  if (isLoading && !isAuthPage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-primary"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const isAuthenticated = !!user;

  return (
    <div className="min-h-screen bg-gray-50">
      <Nav isAuthenticated={isAuthenticated} user={user || undefined} />

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Red Rwanda</h3>
              <p className="text-sm text-gray-600">
                A community-driven platform for sharing ideas and connecting
                with others.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Company</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="/about"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    About
                  </a>
                </li>
                <li>
                  <a
                    href="/contact"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    Contact
                  </a>
                </li>
                <li>
                  <a
                    href="/careers"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    Careers
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Community</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="/guidelines"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    Community Guidelines
                  </a>
                </li>
                <li>
                  <a
                    href="/faq"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    FAQ
                  </a>
                </li>
                <li>
                  <a
                    href="/support"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    Support
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="/privacy"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="/terms"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a
                    href="/cookies"
                    className="text-sm text-gray-600 hover:text-red-600"
                  >
                    Cookie Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-200 mt-8 pt-8 text-center">
            <p className="text-sm text-gray-600">
              &copy; {new Date().getFullYear()} Red Rwanda. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
