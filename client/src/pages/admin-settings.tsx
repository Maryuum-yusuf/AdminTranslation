import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Moon, Sun, Type, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [textSize, setTextSize] = useState(16);
  const { toast } = useToast();

  useEffect(() => {
    // Load settings from localStorage
    const darkMode = localStorage.getItem('adminDarkMode') === 'true';
    const fontSize = parseInt(localStorage.getItem('adminTextSize') || '16');
    setIsDarkMode(darkMode);
    setTextSize(fontSize);
    applyTextSize(fontSize);
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !isDarkMode;
    setIsDarkMode(newDarkMode);
    localStorage.setItem('adminDarkMode', newDarkMode.toString());
    document.documentElement.classList.toggle('dark', newDarkMode);
    
    toast({
      title: "Theme Updated",
      description: newDarkMode ? 'Dark mode enabled!' : 'Light mode enabled!',
    });
  };

  const updateTextSize = (newSize: number[]) => {
    const size = newSize[0];
    setTextSize(size);
    localStorage.setItem('adminTextSize', size.toString());
    applyTextSize(size);
    
    toast({
      title: "Text Size Updated",
      description: `Text size set to ${size}px`,
    });
  };

  const applyTextSize = (size: number) => {
    // Apply text size to specific elements
    const elements = document.querySelectorAll('textarea, .admin-text-content, .admin-translatable-text');
    elements.forEach(element => {
      (element as HTMLElement).style.fontSize = size + 'px';
    });
  };

  const resetSettings = () => {
    setIsDarkMode(false);
    setTextSize(16);
    localStorage.setItem('adminDarkMode', 'false');
    localStorage.setItem('adminTextSize', '16');
    document.documentElement.classList.remove('dark');
    applyTextSize(16);
    
    toast({
      title: "Settings Reset",
      description: "All settings have been reset to default values",
    });
  };

  const setPresetTextSize = (size: number) => {
    setTextSize(size);
    localStorage.setItem('adminTextSize', size.toString());
    applyTextSize(size);
    
    toast({
      title: "Text Size Updated",
      description: `Text size set to ${size}px`,
    });
  };

  return (
    <AdminLayout title="Settings">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Settings</h2>
          <p className="text-sm text-muted-foreground">Customize your admin panel preferences</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Theme Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                Theme Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Dark Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Switch between light and dark themes
                  </p>
                </div>
                <Switch checked={isDarkMode} onCheckedChange={toggleDarkMode} />
              </div>
              
              <div className="flex items-center justify-center p-4 rounded-lg border border-border bg-muted/20">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-2 rounded-lg bg-primary flex items-center justify-center">
                    {isDarkMode ? <Moon className="w-8 h-8 text-white" /> : <Sun className="w-8 h-8 text-white" />}
                  </div>
                  <p className="text-sm font-medium">
                    {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Current theme
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Text Size Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Type className="w-5 h-5" />
                Text Size Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-base">Font Size</Label>
                  <span className="text-sm font-medium bg-muted px-2 py-1 rounded">
                    {textSize}px
                  </span>
                </div>
                <Slider
                  value={[textSize]}
                  onValueChange={updateTextSize}
                  max={32}
                  min={12}
                  step={1}
                  className="w-full"
                />
                <p className="text-sm text-muted-foreground">
                  Adjust the text size for better readability
                </p>
              </div>

              {/* Preset Size Buttons */}
              <div className="space-y-2">
                <Label className="text-sm">Quick Presets</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={textSize === 12 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPresetTextSize(12)}
                  >
                    Small (12px)
                  </Button>
                  <Button
                    variant={textSize === 16 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPresetTextSize(16)}
                  >
                    Medium (16px)
                  </Button>
                  <Button
                    variant={textSize === 20 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPresetTextSize(20)}
                  >
                    Large (20px)
                  </Button>
                  <Button
                    variant={textSize === 24 ? "default" : "outline"}
                    size="sm"
                    onClick={() => setPresetTextSize(24)}
                  >
                    Extra Large (24px)
                  </Button>
                </div>
              </div>

              {/* Preview Text */}
              <div className="p-3 rounded-lg border border-border bg-muted/20">
                <p className="admin-text-content text-foreground" style={{ fontSize: `${textSize}px` }}>
                  Sample text at {textSize}px
                </p>
                <p className="admin-translatable-text text-muted-foreground mt-1" style={{ fontSize: `${Math.max(12, textSize - 2)}px` }}>
                  Translation text preview
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reset Settings */}
        <Card className="border-destructive/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <RotateCcw className="w-5 h-5" />
              Reset Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Reset to Default</Label>
                <p className="text-sm text-muted-foreground">
                  Reset all settings to their default values
                </p>
              </div>
              <Button variant="destructive" onClick={resetSettings}>
                Reset All Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}