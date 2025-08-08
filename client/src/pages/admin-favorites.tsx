import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Star, Search, Trash2, Copy, Share, Heart, Volume2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Favorite {
  _id: string;
  original_text: string;
  translated_text: string;
  timestamp: string;
}

export default function AdminFavorites() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ["/api/favorites"],
    queryFn: () => apiRequest("GET", "/api/favorites").then(res => res.json()),
  });

  const deleteFavoriteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/favorites/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({
        title: "Deleted",
        description: "Favorite removed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete favorite",
        variant: "destructive",
      });
    },
  });

  const clearAllFavoritesMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", "/api/favorites"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({
        title: "Cleared",
        description: "All favorites have been cleared",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear favorites",
        variant: "destructive",
      });
    },
  });

  const filteredFavorites = favorites.filter((fav: Favorite) =>
    fav.original_text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fav.translated_text.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      });
    }).catch(() => {
      toast({
        title: "Error",
        description: "Failed to copy text",
        variant: "destructive",
      });
    });
  };

  const shareText = (text: string, label: string) => {
    if (navigator.share) {
      navigator.share({
        title: `${label} - Favorite Translation`,
        text: text
      }).then(() => {
        toast({
          title: "Shared!",
          description: `${label} shared successfully`,
        });
      }).catch(() => {
        copyToClipboard(text, label);
      });
    } else {
      copyToClipboard(text, label);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString() + " " + new Date(dateString).toLocaleTimeString();
  };

  if (isLoading) {
    return (
      <AdminLayout title="Favorites">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Favorites">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Heart className="w-6 h-6 text-red-500" />
              Favorite Translations
            </h2>
            <p className="text-sm text-muted-foreground">
              {favorites.length} saved translations
            </p>
          </div>
          {favorites.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear All Favorites</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete all favorite translations? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => clearAllFavoritesMutation.mutate()}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Delete All
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search favorites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Favorites List */}
        {filteredFavorites.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {searchTerm ? "No favorites match your search" : "No favorites yet"}
              </h3>
              <p className="text-muted-foreground">
                {searchTerm 
                  ? "Try adjusting your search terms"
                  : "Start adding translations to your favorites to see them here"
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredFavorites.map((favorite: Favorite) => (
              <Card key={favorite._id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      <Badge variant="secondary" className="text-xs">
                        Somali → English
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {formatDate(favorite.timestamp)}
                      </span>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Favorite</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove this translation from favorites?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteFavoriteMutation.mutate(favorite._id)}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Somali Text */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium flex items-center gap-2">
                        <Volume2 className="w-4 h-4" />
                        Somali
                      </Label>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(favorite.original_text, "Somali text")}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => shareText(favorite.original_text, "Somali text")}
                        >
                          <Share className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={favorite.original_text}
                      readOnly
                      className="min-h-16 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800"
                    />
                  </div>

                  {/* English Text */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">English</Label>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(favorite.translated_text, "English text")}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => shareText(favorite.translated_text, "English text")}
                        >
                          <Share className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={favorite.translated_text}
                      readOnly
                      className="min-h-16 bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}