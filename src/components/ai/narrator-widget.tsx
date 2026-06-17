"use client";

import { useState } from "react";
import { aiPortfolioNarrator, AiPortfolioNarratorOutput } from "@/ai/flows/ai-portfolio-narrator";
import { Achievement, UserProfile } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

interface Props {
  achievements: Achievement[];
  profile: UserProfile;
  onNarrationSaved?: (narration: AiPortfolioNarratorOutput) => void;
}

export function AIPortfolioNarratorWidget({ achievements, profile, onNarrationSaved }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AiPortfolioNarratorOutput | null>(null);
  const { toast } = useToast();

  const handleNarrate = async () => {
    if (achievements.length === 0) {
      toast({
        title: "Not enough data",
        description: "Please add some achievements before generating a narration.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const input = {
        studentName: profile.name,
        internships: achievements.filter(a => a.type === "internship").map(a => a.data),
        internalEvents: achievements.filter(a => a.type === "internal_event").map(a => a.data),
        externalEvents: achievements.filter(a => a.type === "external_event").map(a => a.data),
        codingPlatforms: achievements.filter(a => a.type === "coding").map(a => a.data),
        courses: achievements.filter(a => a.type === "course").map(a => a.data),
        certificates: achievements.filter(a => a.type === "certificate").map(a => a.data),
      };

      const narration = await aiPortfolioNarrator(input);
      setResult(narration);
      toast({
        title: "Narration Generated",
        description: "AI has successfully synthesized your achievements.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate narration. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 no-print">
      <Card className="border-none shadow-sm glass overflow-hidden bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="font-headline text-xl flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-primary" />
            AI Portfolio Narrator
          </CardTitle>
          <Button 
            onClick={handleNarrate} 
            disabled={isLoading}
            className="bg-primary hover:bg-primary/90"
          >
            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {isLoading ? "Analyzing..." : "Generate AI Summary"}
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Our AI will synthesize your achievements into industry-ready summaries and a professional personal statement.
          </p>
          
          {result && (
            <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
              <div className="p-4 rounded-lg bg-white/50 dark:bg-black/20 border border-primary/20">
                <h4 className="text-sm font-bold uppercase tracking-wider text-primary mb-2">AI Personal Statement</h4>
                <p className="text-sm leading-relaxed">{result.personalStatement}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-white/30 dark:bg-black/10 text-xs">
                  <h5 className="font-bold mb-1">Coding Skills</h5>
                  <p>{result.codingAchievementsSummary}</p>
                </div>
                <div className="p-3 rounded-lg bg-white/30 dark:bg-black/10 text-xs">
                  <h5 className="font-bold mb-1">Professional Development</h5>
                  <p>{result.coursesSummary}</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full mt-2" 
                onClick={() => onNarrationSaved?.(result)}
              >
                <Save className="w-4 h-4 mr-2" /> Use these summaries in my Portfolio
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
