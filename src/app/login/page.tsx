
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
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
    
    // Simple validation
    if (!name.trim() || !dob) {
      toast({
        title: "Missing Information",
        description: "Please enter both your name and date of birth.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    // Create a deterministic email from the name
    const sanitizedName = name.toLowerCase().trim().replace(/\s+/g, '.');
    const email = `${sanitizedName}@student.app`;
    // Use DOB string as password (e.g., 2000-01-01 -> 2000-01-01)
    const password = dob; 

    try {
      try {
        // Attempt to sign in
        await signInWithEmailAndPassword(auth, email, password);
      } catch (err: any) {
        // Handle "user not found" or "invalid credential" (modern Firebase uses this for both)
        // We attempt to create a user if they don't exist
        if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
          try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(userCredential.user, { displayName: name });
            
            // Save student profile to Firestore
            await setDoc(doc(db, "students", userCredential.user.uid), {
              name: name,
              dob: dob,
              bio: "Future Tech Professional",
              createdAt: new Date().toISOString()
            });
          } catch (createErr: any) {
            // If creation fails with "email already in use", then the original "invalid-credential" 
            // from the login attempt was actually just a wrong password (DOB mismatch)
            if (createErr.code === "auth/email-already-in-use") {
              throw new Error("Login failed. Please ensure your Name and Date of Birth match your initial registration.");
            }
            throw createErr;
          }
        } else {
          throw err;
        }
      }
      
      toast({
        title: "Success",
        description: `Welcome back, ${name}!`,
      });
      router.push("/");
    } catch (error: any) {
      console.error("Auth error:", error);
      toast({
        title: "Authentication Error",
        description: error.message || "Please check your details and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full shimmer-bg opacity-30 -z-10" />
      
      <Card className="max-w-md w-full border-none shadow-2xl glass animate-in fade-in zoom-in duration-500">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
            <Sparkles className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-headline font-bold">CredentialFlow</CardTitle>
            <CardDescription className="text-muted-foreground">
              Sign in with your Name and Date of Birth.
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
                className="text-lg h-12 focus:ring-primary"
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
                className="text-lg h-12 focus:ring-primary"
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
                  Processing...
                </>
              ) : (
                <>
                  Enter Dashboard
                  <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </form>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            First time? Your account will be created automatically.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
