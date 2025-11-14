import { useQuery } from "@tanstack/react-query";

// Mock data fetching function
const fetchDashboardData = async () => {
  // Simulate API call
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return {
    stats: [
      {
        id: 1,
        title: "Total Users",
        value: "12,345",
        change: "+12%",
        trend: "up",
      },
      {
        id: 2,
        title: "Active Projects",
        value: "89",
        change: "+5%",
        trend: "up",
      },
      {
        id: 3,
        title: "Revenue",
        value: "$54,321",
        change: "+23%",
        trend: "up",
      },
      {
        id: 4,
        title: "Support Tickets",
        value: "23",
        change: "-15%",
        trend: "down",
      },
    ],
    recentActivity: [
      { id: 1, action: "New user registered", time: "2 minutes ago" },
      { id: 2, action: "Project completed", time: "15 minutes ago" },
      { id: 3, action: "Payment received", time: "1 hour ago" },
      { id: 4, action: "System update deployed", time: "3 hours ago" },
    ],
  };
};

export default function Dashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboardData,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600 font-semibold">
          Failed to load dashboard data
        </p>
        <p className="text-gray-600 mt-2">Please try again later</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back! Here's what's happening today.
          </p>
        </div>
        <button
          type="button"
          className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
        >
          Generate Report
        </button>
      </div>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {data?.stats.map((stat) => (
          <div
            key={stat.id}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-gray-500 text-sm font-medium">
                {stat.title}
              </h3>
              <span
                className={`text-sm font-semibold ${
                  stat.trend === "up" ? "text-green-600" : "text-red-600"
                }`}
              >
                {stat.change}
              </span>
            </div>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {stat.value}
            </p>
            <div className="mt-4 flex items-center">
              <span
                className={`text-xs ${
                  stat.trend === "up" ? "text-green-600" : "text-red-600"
                }`}
              >
                {stat.trend === "up" ? "↑" : "↓"}{" "}
                {stat.trend === "up" ? "Increasing" : "Decreasing"}
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <section className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Recent Activity
          </h2>
          <div className="space-y-4">
            {data?.recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  <span className="text-gray-700">{activity.action}</span>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mt-6 w-full text-center text-red-600 hover:text-red-700 font-semibold"
          >
            View All Activity
          </button>
        </section>

        {/* Quick Actions */}
        <section className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="space-y-3">
            <button
              type="button"
              className="w-full text-left px-4 py-3 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
            >
              <span className="text-red-600 font-semibold">
                + Create New Project
              </span>
            </button>
            <button
              type="button"
              className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <span className="text-gray-700 font-semibold">
                📊 View Analytics
              </span>
            </button>
            <button
              type="button"
              className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <span className="text-gray-700 font-semibold">⚙️ Settings</span>
            </button>
            <button
              type="button"
              className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <span className="text-gray-700 font-semibold">
                👥 Team Management
              </span>
            </button>
            <button
              type="button"
              className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <span className="text-gray-700 font-semibold">
                📧 Send Invitation
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Charts Section (Placeholder) */}
      <section className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Performance Overview
        </h2>
        <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
          <p className="text-gray-500">Chart visualization will go here</p>
        </div>
      </section>
    </div>
  );
}
