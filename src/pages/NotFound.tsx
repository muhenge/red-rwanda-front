import { Link } from 'react-router';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center space-y-6 px-4">
        {/* 404 Visual */}
        <div className="relative">
          <h1 className="text-9xl font-bold text-gray-200">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-6xl">🔍</span>
          </div>
        </div>

        {/* Error Message */}
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-gray-900">Page Not Found</h2>
          <p className="text-gray-600 max-w-md mx-auto">
            Oops! The page you're looking for doesn't exist. It might have been
            moved or deleted.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center pt-4">
          <Link
            to="/"
            className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
          >
            Go Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Go Back
          </button>
        </div>

        {/* Helpful Links */}
        <div className="pt-8">
          <p className="text-sm text-gray-500 mb-3">You might be looking for:</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/about" className="text-red-600 hover:text-red-700 underline">
              About Us
            </Link>
            <Link to="/dashboard" className="text-red-600 hover:text-red-700 underline">
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
