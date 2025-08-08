import { apiRequest } from "./queryClient";

export const adminApi = {
  // User management
  getUsers: () => apiRequest("GET", "/api/admin/users"),
  getStats: () => apiRequest("GET", "/api/admin/stats"),
  getTranslationStats: () => apiRequest("GET", "/api/admin/translation-stats"),
  
  // User actions
  suspendUser: (userId: string) => apiRequest("POST", `/api/admin/users/${userId}/suspend`),
  deleteUser: (userId: string) => apiRequest("DELETE", `/api/admin/users/${userId}`),
  
  // System settings
  updateSettings: (settings: any) => apiRequest("POST", "/api/admin/settings", settings),
  getSettings: () => apiRequest("GET", "/api/admin/settings"),
};
