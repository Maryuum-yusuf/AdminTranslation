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
import { History, Search, Trash2, Copy, Share, Star, Volume2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface HistoryItem {
  _id: string;
  original_text: string;
  translated_text: string;
  timestamp: string;
}

export default function AdminHistory() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: history = [], isLoading } = useQuery({
    queryKey: ["/api/history"],
    queryFn: () => apiRequest("GET", "/api/history").then(res => res.json()),
  });

  const deleteHistoryMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/history/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
      toast({
        title: "Deleted",
        description: "History item removed successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete history item",
        variant: "destructive",
      });
    },
  });

  const clearAllHistoryMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", "/api/history"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/history"] });
      toast({
        title: "Cleared",
        description: "All translation history has been cleared",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear history",
        variant: "destructive",
      });
    },
  });

  const addToFavoritesMutation = useMutation({
    mutationFn: (item: HistoryItem) => 
      apiRequest("POST", "/api/favorites", {
        original: item.original_text,
        translated: item.translated_text,
        sourceLanguage: 'so',
        targetLanguage: 'en'
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({
        title: "Added to Favorites!",
        description: "Translation saved to your favorites",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add to favorites",
        variant: "destructive",
      });
    },
  });

  const filteredHistory = history.filter((item: HistoryItem) =>
    item.original_text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.translated_text.toLowerCase().includes(searchTerm.toLowerCase())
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
        title: `${label} - Translation History`,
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
      <AdminLayout title="History">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="History">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <History className="w-6 h-6 text-blue-500" />
              Translation History
            </h2>
            <p className="text-sm text-muted-foreground">
              {history.length} translation records
            </p>
          </div>
          {history.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear All History</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete all translation history? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => clearAllHistoryMutation.mutate()}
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
            placeholder="Search translation history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* History List */}
        {filteredHistory.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {searchTerm ? "No history matches your search" : "No translation history yet"}
              </h3>
              <p className="text-muted-foreground">
                {searchTerm 
                  ? "Try adjusting your search terms"
                  : "Start translating to see your history here"
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredHistory.map((item: HistoryItem) => (
              <Card key={item._id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <History className="w-4 h-4 text-blue-500" />
                      <Badge variant="secondary" className="text-xs">
                        Somali → English
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {formatDate(item.timestamp)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => addToFavoritesMutation.mutate(item)}
                        className="text-yellow-600 hover:text-yellow-700"
                      >
                        <Star className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete History Item</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove this translation from history?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteHistoryMutation.mutate(item._id)}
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
                          onClick={() => copyToClipboard(item.original_text, "Somali text")}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => shareText(item.original_text, "Somali text")}
                        >
                          <Share className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={item.original_text}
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
                          onClick={() => copyToClipboard(item.translated_text, "English text")}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => shareText(item.translated_text, "English text")}
                        >
                          <Share className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      value={item.translated_text}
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