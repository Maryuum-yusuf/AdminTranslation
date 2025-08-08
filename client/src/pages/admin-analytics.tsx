import AdminLayout from "@/components/admin/AdminLayout";
import StatsCard from "@/components/admin/StatsCard";
import ChartCard from "@/components/admin/ChartCard";
import { useAdminData } from "@/hooks/useAdminData";
import { Activity, Users, Star, TrendingUp } from "lucide-react";

export default function AdminAnalytics() {
  const { stats, translationStats, isLoading } = useAdminData();

  if (isLoading) {
    return (
      <AdminLayout title="Analytics">
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }

  const mockUsageData = [
    { name: "Text Translation", value: 45 },
    { name: "Voice Input", value: 25 },
    { name: "Favorites", value: 20 },
    { name: "History", value: 10 },
  ];

  const mockRetentionData = [
    { name: "Week 1", value: 100 },
    { name: "Week 2", value: 85 },
    { name: "Week 3", value: 70 },
    { name: "Week 4", value: 65 },
  ];

  return (
    <AdminLayout title="Analytics & Reports">
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Analytics & Reports</h2>
          <p className="text-sm text-muted-foreground">Detailed insights and performance metrics</p>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card rounded-xl shadow-sm border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Translation Volume</h3>
              <Activity className="w-5 h-5 text-blue-500" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Today</span>
                <span className="font-semibold text-foreground">2,847</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">This Week</span>
                <span className="font-semibold text-foreground">18,234</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">This Month</span>
                <span className="font-semibold text-foreground">76,589</span>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-sm border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">User Engagement</h3>
              <Users className="w-5 h-5 text-green-500" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Daily Active Users</span>
                <span className="font-semibold text-foreground">{stats?.activeToday || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Weekly Active Users</span>
                <span className="font-semibold text-foreground">{stats?.totalUsers || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Monthly Active Users</span>
                <span className="font-semibold text-foreground">{Math.round((stats?.totalUsers || 0) * 1.2)}</span>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl shadow-sm border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">Popular Features</h3>
              <Star className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Favorites Used</span>
                <span className="font-semibold text-foreground">{stats?.totalFavorites || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">History Accessed</span>
                <span className="font-semibold text-foreground">{Math.round((stats?.totalTranslations || 0) * 0.8)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Voice Input Used</span>
                <span className="font-semibold text-foreground">{Math.round((stats?.totalTranslations || 0) * 0.3)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard
            title="Usage Patterns"
            type="pie"
            data={mockUsageData}
            dataKey="value"
            nameKey="name"
            color="#6366f1"
          />
          <ChartCard
            title="User Retention"
            type="line"
            data={mockRetentionData}
            dataKey="value"
            nameKey="name"
            color="#8b5cf6"
          />
        </div>
      </div>
    </AdminLayout>
  );
}
