
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { useAuth, useFirestore } from "@/firebase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Loader2, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;
    setIsLoading(true);

    // We use Name as part of a deterministic email and DOB as password for this specific login requirement
    const sanitizedName = name.toLowerCase().replace(/\s+/g, '');
    const email = `${sanitizedName}@student.app`;
    const password = dob.replace(/-/g, ''); // 2000-01-01 -> 20000101

    try {
      try {
        // Try to sign in
        await signInWithEmailAndPassword(auth, email, password);
      } catch (err: any) {
        // If user doesn't exist, create them
        if (err.code === "auth/user-not-found") {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(userCredential.user, { displayName: name });
          
          // Save initial profile to Firestore
          await setDoc(doc(db, "students", userCredential.user.uid), {
            name: name,
            dob: dob,
            bio: "Future Tech Professional",
            createdAt: new Date().toISOString()
          });
        } else {
          throw err;
        }
      }
      
      router.push("/");
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "Please check your details and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <Card className="max-w-md w-full border-none shadow-2xl glass animate-in fade-in zoom-in duration-500">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-headline font-bold">Welcome!</CardTitle>
            <CardDescription className="text-muted-foreground">
              Sign in with your Name and DOB to access your portfolio.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignIn} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs uppercase tracking-widest font-bold">Full Name</Label>
              <Input 
                id="name" 
                placeholder="e.g. Alex Johnson" 
                className="text-lg h-12"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dob" className="text-xs uppercase tracking-widest font-bold">Date of Birth</Label>
              <Input 
                id="dob" 
                type="date"
                className="text-lg h-12"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full h-12 text-lg font-headline group" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Access Dashboard
                  <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
