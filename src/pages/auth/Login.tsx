import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ email: "", password: "" });

  const { login, isLoginLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    const newErrors = { email: "", password: "" };
    if (!email.trim()) newErrors.email = "Email is required";
    if (!password) newErrors.password = "Password is required";

    if (newErrors.email || newErrors.password) {
      setErrors(newErrors);
      return;
    }

    const result = await login({ email, password });

    if (!result.success) {
      alert(result.error || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-12 h-12 gradient-teal rounded-lg flex items-center justify-center text-white font-bold text-2xl shadow-lg">
              R
            </div>
            <span className="font-bold text-2xl text-gradient-teal">Red Rwanda</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="mt-2 text-gray-600">Log in to your account</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-lg border border-teal-primary/10 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: "" }));
                }}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.email ? "border-red-500" : "border-gray-300"
                  }`}
                placeholder="john@example.com"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: "" }));
                }}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.password ? "border-red-500" : "border-gray-300"
                  }`}
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoginLoading}
              className="w-full px-4 py-2 gradient-teal-hover text-white rounded-lg font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoginLoading ? "Logging in..." : "Log in"}
            </button>
          </form>
        </div>

        {/* Signup Link */}
        <p className="text-center mt-6 text-gray-600">
          Don't have an account?{" "}
          <Link to="/register" className="text-teal-primary font-medium hover:underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
