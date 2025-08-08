import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, AlertTriangle, Trash2 } from "lucide-react";
import type { User } from "@shared/schema";

interface UserModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
}

export default function UserModal({ user, isOpen, onClose }: UserModalProps) {
  const formatDate = (date: Date | null) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* User Header */}
          <div className="flex items-center space-x-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={user.profileImageUrl || undefined} />
              <AvatarFallback className="text-lg">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h4 className="text-xl font-semibold text-foreground">
                {user.firstName} {user.lastName}
              </h4>
              <p className="text-muted-foreground">{user.email}</p>
              <div className="mt-2">
                <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                  Active
                </Badge>
                {user.isAdmin && (
                  <Badge variant="secondary" className="ml-2">
                    Admin
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* User Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h5 className="font-semibold text-foreground">Account Information</h5>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-muted-foreground">User ID</label>
                  <p className="text-foreground">#{user.id.slice(-8)}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Join Date</label>
                  <p className="text-foreground">{formatDate(user.createdAt)}</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Last Updated</label>
                  <p className="text-foreground">{formatDate(user.updatedAt)}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h5 className="font-semibold text-foreground">Usage Statistics</h5>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-muted-foreground">Total Translations</label>
                  <p className="text-foreground">Loading...</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Favorites</label>
                  <p className="text-foreground">Loading...</p>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Last Active</label>
                  <p className="text-foreground">Loading...</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-6 border-t border-border">
            <div className="flex justify-end space-x-3">
              <Button variant="outline" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Send Message
              </Button>
              <Button variant="secondary" className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Suspend Account
              </Button>
              <Button variant="destructive" className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                Delete Account
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
