"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "@/firebase";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
  auth,
  email,
  password
);

localStorage.setItem("student_id", userCredential.user.uid);
localStorage.setItem(
  "student_name",
  userCredential.user.displayName || email
);

      toast({
        title: "Welcome!",
        description: "Logged in successfully",
      });

      router.push("/dashboard");
    } catch (error) {
      console.log(error);

      toast({
        title: "Login Failed",
        description: "Invalid email or password",
        variant: "destructive",
      });
    }
  };

  const handleSignup = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
  auth,
  email,
  password
);

localStorage.setItem("student_id", userCredential.user.uid);
localStorage.setItem(
  "student_name",
  userCredential.user.displayName || email
);

      toast({
        title: "Account Created!",
        description: "Your account has been created successfully.",
      });

      router.push("/dashboard");
    } catch (error: any) {
      console.log(error);

      let message = "Could not create account.";

      if (error.code === "auth/email-already-in-use") {
        message = "This email is already registered.";
      } else if (error.code === "auth/weak-password") {
        message = "Password must be at least 6 characters.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      }

      toast({
        title: "Signup Failed",
        description: message,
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
              Achievement Tracker
            </CardTitle>

            <CardDescription>
              Login or Create Account using Email and Password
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
            onClick={handleLogin}
            className="w-full h-12 text-lg"
          >
            Login
          </Button>

          <Button
            onClick={handleSignup}
            variant="outline"
            className="w-full h-12 text-lg"
          >
            Create Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}