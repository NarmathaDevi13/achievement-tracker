"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, ChevronRight, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setIsLoading(true);

    try {
      // Create a persistent ID based on the name (simplified for name-only auth)
      // In a real app, this might check Firestore first
      const studentId = name.toLowerCase().replace(/\s+/g, '-');
      
      localStorage.setItem('student_id', studentId);
      localStorage.setItem('student_name', name);
      
      toast({
        title: "Welcome!",
        description: `Signed in as ${name}.`,
      });
      
      router.push("/");
      // Trigger a page refresh to update auth state across components
      window.dispatchEvent(new Event('storage'));
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full shimmer-bg opacity-30 -z-10" />
      
      <Card className="max-w-md w-full border-none shadow-2xl glass animate-in fade-in zoom-in duration-500">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
            <User className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-headline font-bold">CredentialFlow</CardTitle>
            <CardDescription className="text-muted-foreground">
              Enter your name to access your portfolio.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignIn} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs uppercase tracking-widest font-bold">Your Full Name</Label>
              <Input 
                id="name" 
                placeholder="e.g. Alex Johnson" 
                className="text-lg h-12 focus:ring-primary"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full h-12 text-lg font-headline group" disabled={isLoading || !name.trim()}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Entering...
                </>
              ) : (
                <>
                  Continue
                  <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-muted-foreground italic">
            Your data is saved to your name. Use the same name to log back in.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
