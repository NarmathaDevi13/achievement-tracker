"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/firebase";

export default function SignUpPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);

      toast({
        title: "Account Created!",
        description: "You can now login",
      });

      router.push("/login");
    } catch (error: any) {
      console.log(error);

      toast({
        title: "Signup Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">

      <Card className="max-w-md w-full shadow-2xl">
        <CardHeader className="text-center space-y-4">

          <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
            <User className="w-10 h-10 text-primary" />
          </div>

          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold">
              Sign Up
            </CardTitle>

            <CardDescription>
              Create your account
            </CardDescription>
          </div>

        </CardHeader>

        <CardContent className="space-y-3">

          <input
            className="w-full p-2 border rounded"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="w-full p-2 border rounded"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button
            onClick={handleSignup}
            className="w-full h-12 text-lg"
          >
            Create Account
          </Button>

        </CardContent>
      </Card>

    </div>
  );
}