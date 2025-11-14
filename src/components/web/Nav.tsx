import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  Search,
  Bell,
  Menu,
  X,
  Edit,
  User,
  Settings,
  LogOut,
  Home,
  Bookmark,
  Hash,
} from "lucide-react";

interface NavProps {
  isAuthenticated?: boolean;
  user?: {
    id: number;
    email: string;
    firstname: string;
    lastname: string;
    username: string;
    bio: string;
    about: string;
    slug: string;
    created_at: string;
    updated_at: string;
  };
}

function Nav({ isAuthenticated = false, user }: NavProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(
        `${import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api"}/auth/logout`,
        {
          method: "DELETE",
          credentials: "include", // Send cookies
        },
      );
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      // Backend clears the cookie, just redirect
      window.location.href = "/login";
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-teal-primary/10 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between h-14">
          {/* Left: Logo + Menu Toggle (Mobile) */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-2 rounded-lg hover-teal transition-colors"
              aria-label="Toggle menu"
            >
              {showMobileMenu ? <X size={20} className="text-teal-primary" /> : <Menu size={20} className="text-teal-primary" />}
            </button>

            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 gradient-teal rounded-lg flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-md">
                R
              </div>
              <span className="hidden sm:block font-bold text-lg sm:text-xl text-gradient-teal">
                Red Rwanda
              </span>
            </Link>
          </div>

          {/* Center: Search Bar */}
          <div className="flex-1 max-w-xl mx-4 hidden md:block">
            <form onSubmit={handleSearch} className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-primary/60"
                size={20}
              />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-teal-primary/20 rounded-lg focus:outline-none focus:ring-2 ring-teal focus:border-transparent bg-teal-50 placeholder:text-teal-primary/50"
              />
            </form>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Mobile Search Icon */}
            <button
              type="button"
              onClick={() => setShowMobileSearch(!showMobileSearch)}
              className="md:hidden p-2 rounded-lg hover-teal transition-colors"
              aria-label="Search"
            >
              {showMobileSearch ? <X size={20} className="text-teal-primary" /> : <Search size={20} className="text-teal-primary" />}
            </button>

            {isAuthenticated ? (
              <>
                {/* Write Post Button */}
                <Link
                  to="/new"
                  className="hidden md:flex items-center gap-2 px-3 lg:px-4 py-2 gradient-teal-hover text-white rounded-lg font-medium shadow-md text-sm lg:text-base"
                >
                  <Edit size={16} className="lg:w-[18px] lg:h-[18px]" />
                  <span className="hidden lg:inline">Write</span>
                </Link>

                {/* Mobile Write Button - Icon Only */}
                <Link
                  to="/new"
                  className="md:hidden p-2 rounded-lg gradient-teal-hover text-white shadow-md"
                  aria-label="Write post"
                >
                  <Edit size={18} />
                </Link>

                {/* Notifications */}
                <button
                  type="button"
                  className="relative p-2 rounded-lg hover-teal transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={18} className="sm:w-5 sm:h-5 text-teal-primary" />
                  <span className="absolute top-1 right-1 w-2 h-2 notification-badge-teal rounded-full"></span>
                </button>

                {/* User Menu */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 p-1 rounded-lg hover-teal transition-colors"
                    aria-label="User menu"
                  >
                    <div className="w-8 h-8 rounded-full gradient-teal flex items-center justify-center text-white font-medium shadow-md text-sm">
                      {user?.firstname?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  </button>

                  {/* User Dropdown */}
                  {showUserMenu && (
                    <>
                      <button
                        type="button"
                        className="fixed inset-0 z-10 cursor-default"
                        onClick={() => setShowUserMenu(false)}
                        aria-label="Close menu"
                      />
                      <div className="absolute right-0 mt-2 w-56 sm:w-64 bg-white rounded-lg shadow-xl border border-teal-primary/20 py-2 z-20 max-h-[calc(100vh-5rem)] overflow-y-auto">
                        <div className="px-4 py-3 border-b border-teal-primary/10 bg-teal-50">
                          <p className="font-semibold text-teal-primary text-sm sm:text-base truncate">
                            {user?.firstname} {user?.lastname}
                          </p>
                          <p className="text-xs sm:text-sm text-teal-primary/70 truncate">
                            @{user?.username}
                          </p>
                        </div>

                        <div className="py-2">
                          <Link
                            to={`/@${user?.username}`}
                            className="flex items-center gap-3 px-4 py-2 hover-teal transition-colors text-sm sm:text-base"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <User size={18} className="text-teal-primary flex-shrink-0" />
                            <span className="text-gray-700">Profile</span>
                          </Link>
                          <Link
                            to="/dashboard"
                            className="flex items-center gap-3 px-4 py-2 hover-teal transition-colors text-sm sm:text-base"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <Home size={18} className="text-teal-primary flex-shrink-0" />
                            <span className="text-gray-700">Dashboard</span>
                          </Link>
                          <Link
                            to="/bookmarks"
                            className="flex items-center3 px-4 py-2 hover-teal transition-colors text-sm sm:text-base"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <Bookmark size={18} className="text-teal-primary flex-shrink-0" />
                            <span className="text-gray-700">Bookmarks</span>
                          </Link>
                          <Link
                            to="/settings"
                            className="flex items-center gap-3 px-4 py-2 hover-teal transition-colors text-sm sm:text-base"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <Settings size={18} className="text-teal-primary flex-shrink-0" />
                            <span className="text-gray-700">Settings</span>
                          </Link>
                        </div>

                        <div className="border-t border-teal-primary/10 pt-2">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex items-center gap-3 px-4 py-2 hover:bg-red-50 transition-colors w-full text-left text-red-600 text-sm sm:text-base"
                          >
                            <LogOut size={18} className="flex-shrink-0" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Non-authenticated actions */}
                <Link
                  to="/login"
                  className="px-2 sm:px-3 lg:px-4 py-2 text-teal-primary hover-teal rounded-lg transition-colors font-medium text-sm lg:text-base"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-2 sm:px-3 lg:px-4 py-2 gradient-teal-hover text-white rounded-lg font-medium shadow-md text-sm lg:text-base whitespace-nowrap"
                >
                  <span className="hidden sm:inline">Create account</span>
                  <span className="sm:hidden">Sign up</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Search Bar - Toggleable */}
        {showMobileSearch && (
          <div className="md:hidden pb-3 pt-2 animate-in slide-in-from-top-2 duration-200">
            <form onSubmit={handleSearch} className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-primary/60"
                size={18}
              />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full pl-10 pr-4 py-2 border border-teal-primary/20 rounded-lg focus:outline-none focus:ring-2 ring-teal focus:border-transparent text-sm bg-teal-50 placeholder:text-teal-primary/50"
              />
            </form>
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div className="lg:hidden border-t border-teal-primary/10 bg-white shadow-lg animate-in slide-in-from-top-2 duration-200">
          <div className="px-3 sm:px-4 py-3 space-y-1 max-h-[calc(100vh-4rem)] overflow-y-auto">
            {isAuthenticated ? (
              <>
                <Link
                  to="/new"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover-teal transition-colors font-medium text-teal-primary"
                  onClick={() => setShowMobileMenu(false)}
                >
                  <Edit size={18} className="flex-shrink-0" />
                  <span>Write Post</span>
                </Link>
                <Link
                  to="/"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover-teal transition-colors text-gray-700"
                  onClick={() => setShowMobileMenu(false)}
                >
                  <Home size={18} className="text-teal-primary flex-shrink-0" />
                  <span>Home</span>
                </Link>
                <Link
                  to="/trending"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover-teal transition-colors text-gray-700"
                  onClick={() => setShowMobileMenu(false)}
                >
                  <Hash size={18} className="text-teal-primary flex-shrink-0" />
                  <span>Trending</span>
                </Link>
                <Link
                  to="/bookmarks"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover-teal transition-colors text-gray-700"
                  onClick={() => setShowMobileMenu(false)}
                >
                  <Bookmark size={18} className="text-teal-primary flex-shrink-0" />
                  <span>Bookmarks</span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover-teal transition-colors text-gray-700"
                  onClick={() => setShowMobileMenu(false)}
                >
                  <Home size={18} className="text-teal-primary flex-shrink-0" />
                  <span>Home</span>
                </Link>
                <Link
                  to="/about"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover-teal transition-colors text-gray-700"
                  onClick={() => setShowMobileMenu(false)}
                >
                  <span>About</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Nav;
