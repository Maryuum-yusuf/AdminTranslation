import { useState, useRef, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, MicOff, Copy, Share, Trash2, Star, Volume2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminTranslation() {
  const [somaliText, setSomaliText] = useState("");
  const [englishText, setEnglishText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'so-SO'; // Somali
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onstart = () => {
        setIsRecording(true);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        setIsRecording(false);
        toast({
          title: "Voice Recognition Error",
          description: `Error: ${event.error}`,
          variant: "destructive",
        });
      };

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSomaliText(transcript);
        // Auto-translate speech input
        translateText(transcript);
      };
    }
  }, []);

  const startRecording = () => {
    if (recognitionRef.current && !isRecording) {
      recognitionRef.current.start();
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
    }
  };

  const translateText = async (textToTranslate?: string) => {
    const text = textToTranslate || somaliText;
    if (!text.trim()) {
      toast({
        title: "No Text",
        description: "Please enter Somali text to translate",
        variant: "destructive",
      });
      return;
    }

    setIsTranslating(true);
    try {
      // Try main API first
      const response = await fetch("/api/translate", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() })
      });

      if (response.ok) {
        const data = await response.json();
        setEnglishText(data.translated_text || data.translation);
      } else {
        // Fallback to Google Translate
        await translateWithGoogle(text);
      }
    } catch (error) {
      // Fallback to Google Translate
      await translateWithGoogle(text);
    } finally {
      setIsTranslating(false);
    }
  };

  const translateWithGoogle = async (text: string) => {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=so&tl=en&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      const data = await response.json();
      const translation = data[0]?.map((item: any) => item[0]).join(' ');
      setEnglishText(translation || 'Translation error');
    } catch (error) {
      setEnglishText('Translation error - please try again');
      toast({
        title: "Translation Error",
        description: "Could not translate text. Please try again.",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text.trim()) {
      toast({
        title: "Nothing to Copy",
        description: `No ${label.toLowerCase()} text to copy`,
        variant: "destructive",
      });
      return;
    }

    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: "Copied!",
        description: `${label} text copied to clipboard`,
      });
    }).catch(() => {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      toast({
        title: "Copied!",
        description: `${label} text copied to clipboard`,
      });
    });
  };

  const shareText = (text: string, label: string) => {
    if (!text.trim()) {
      toast({
        title: "Nothing to Share",
        description: `No ${label.toLowerCase()} text to share`,
        variant: "destructive",
      });
      return;
    }

    if (navigator.share) {
      navigator.share({
        title: `${label} Translation`,
        text: text
      }).then(() => {
        toast({
          title: "Shared!",
          description: `${label} text shared successfully`,
        });
      }).catch(() => {
        copyToClipboard(text, label);
      });
    } else {
      copyToClipboard(text, label);
    }
  };

  const clearText = (type: 'somali' | 'english' | 'both') => {
    if (type === 'somali' || type === 'both') setSomaliText("");
    if (type === 'english' || type === 'both') setEnglishText("");
  };

  const addToFavorites = async () => {
    if (!somaliText.trim() || !englishText.trim()) {
      toast({
        title: "Cannot Add to Favorites",
        description: "Both Somali and English text are required",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/favorites", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          original: somaliText,
          translated: englishText,
          sourceLanguage: 'so',
          targetLanguage: 'en'
        })
      });

      if (response.ok) {
        toast({
          title: "Added to Favorites!",
          description: "Translation saved to your favorites",
        });
      } else {
        throw new Error('Failed to add to favorites');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not add to favorites",
        variant: "destructive",
      });
    }
  };

  return (
    <AdminLayout title="Translation">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Somali ➜ English Translator</h2>
          <p className="text-sm text-muted-foreground">Translate text with voice recognition support</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Somali Input */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span>Somali</span>
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex gap-2">
                  {recognitionRef.current && (
                    <Button
                      variant={isRecording ? "destructive" : "outline"}
                      size="sm"
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={isTranslating}
                    >
                      {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => clearText('somali')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={somaliText}
                onChange={(e) => setSomaliText(e.target.value)}
                placeholder="Ku qor ama ku hadal Somali ah..."
                className="min-h-32 text-base"
                disabled={isRecording}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(somaliText, "Somali")}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => shareText(somaliText, "Somali")}
                >
                  <Share className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* English Output */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>English</span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addToFavorites}
                    disabled={!somaliText.trim() || !englishText.trim()}
                  >
                    <Star className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => clearText('english')}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={englishText}
                readOnly
                placeholder="Translation will appear here..."
                className="min-h-32 text-base bg-muted/30"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(englishText, "English")}
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => shareText(englishText, "English")}
                >
                  <Share className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Translation Actions */}
        <div className="flex justify-center gap-4">
          <Button
            onClick={() => translateText()}
            disabled={!somaliText.trim() || isTranslating}
            size="lg"
            className="min-w-32"
          >
            {isTranslating ? "Translating..." : "Translate"}
          </Button>
          <Button
            variant="outline"
            onClick={() => clearText('both')}
            size="lg"
          >
            Clear All
          </Button>
        </div>

        {/* Voice Recognition Info */}
        {!recognitionRef.current && (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20">
            <CardContent className="pt-4">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                Voice recognition is not supported in your browser. Please type your text manually.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}