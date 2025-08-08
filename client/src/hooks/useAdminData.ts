import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/lib/adminApi";

export function useAdminData() {
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: () => adminApi.getUsers().then(res => res.json()),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: () => adminApi.getStats().then(res => res.json()),
  });

  const { data: translationStats, isLoading: translationStatsLoading } = useQuery({
    queryKey: ["/api/admin/translation-stats"],
    queryFn: () => adminApi.getTranslationStats().then(res => res.json()),
  });

  return {
    users,
    stats,
    translationStats,
    isLoading: usersLoading || statsLoading || translationStatsLoading,
  };
}
