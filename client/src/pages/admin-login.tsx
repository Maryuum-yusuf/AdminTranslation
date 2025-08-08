import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Languages } from "lucide-react";

export default function AdminLogin() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-center space-x-2">
              <Languages className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Translation App</h1>
            </div>
            <h2 className="text-2xl font-bold text-foreground">Admin Panel</h2>
            <p className="text-muted-foreground">Access the admin dashboard</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button 
            onClick={handleLogin}
            className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-3"
            size="lg"
          >
            Login with Replit
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Only administrators can access this panel
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
