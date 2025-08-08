import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import StatsCard from "@/components/admin/StatsCard";
import ChartCard from "@/components/admin/ChartCard";
import { useAdminData } from "@/hooks/useAdminData";
import { Activity, Users, Star, Clock, TrendingUp, BarChart3 } from "lucide-react";

export default function AdminDashboard() {
  const { stats, translationStats, isLoading } = useAdminData();
  const [recentActivity] = useState([
    { id: 1, type: "user", message: "New user Ahmed Hassan registered", time: "2 minutes ago" },
    { id: 2, type: "translation", message: "150 new translations completed", time: "15 minutes ago" },
    { id: 3, type: "favorite", message: "User Fatima Ali added 5 favorites", time: "1 hour ago" },
  ]);

  if (isLoading) {
    return (
      <AdminLayout title="Dashboard">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Users"
            value={stats?.totalUsers?.toLocaleString() || "0"}
            change="+12%"
            changeType="positive"
            icon={<Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
            bgColor="bg-blue-100 dark:bg-blue-900/30"
          />
          <StatsCard
            title="Translations"
            value={stats?.totalTranslations?.toLocaleString() || "0"}
            change="+28%"
            changeType="positive"
            icon={<Activity className="w-6 h-6 text-green-600 dark:text-green-400" />}
            bgColor="bg-green-100 dark:bg-green-900/30"
          />
          <StatsCard
            title="Active Today"
            value={stats?.activeToday?.toLocaleString() || "0"}
            change="+8%"
            changeType="positive"
            icon={<Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />}
            bgColor="bg-purple-100 dark:bg-purple-900/30"
          />
          <StatsCard
            title="Favorites"
            value={stats?.totalFavorites?.toLocaleString() || "0"}
            change="+15%"
            changeType="positive"
            icon={<Star className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />}
            bgColor="bg-yellow-100 dark:bg-yellow-900/30"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Translation Activity"
            type="line"
            data={translationStats?.daily || []}
            dataKey="count"
            nameKey="date"
            color="#3b82f6"
          />
          <ChartCard
            title="User Growth"
            type="bar"
            data={translationStats?.weekly || []}
            dataKey="count"
            nameKey="week"
            color="#10b981"
          />
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-xl shadow-sm border border-border">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Recent Activity
            </h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-4">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'user' ? 'bg-blue-500' :
                    activity.type === 'translation' ? 'bg-green-500' : 'bg-purple-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{activity.message}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
