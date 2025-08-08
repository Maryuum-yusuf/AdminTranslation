import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminTranslation from "@/pages/admin-translation";
import AdminFavorites from "@/pages/admin-favorites";
import AdminHistory from "@/pages/admin-history";
import AdminUsers from "@/pages/admin-users";
import AdminAnalytics from "@/pages/admin-analytics";
import AdminSettings from "@/pages/admin-settings";
import AdminLogin from "@/pages/admin-login";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  // Check if user is admin
  if (!user || !user.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-4">You need admin privileges to access this panel.</p>
          <a href="/api/logout" className="text-primary hover:underline">Logout</a>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/" component={AdminDashboard} />
      <Route path="/translation" component={AdminTranslation} />
      <Route path="/favorites" component={AdminFavorites} />
      <Route path="/history" component={AdminHistory} />
      <Route path="/users" component={AdminUsers} />
      <Route path="/analytics" component={AdminAnalytics} />
      <Route path="/settings" component={AdminSettings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
