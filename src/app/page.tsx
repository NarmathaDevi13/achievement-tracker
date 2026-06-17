
"use client";

import { useAchievements } from "@/hooks/use-achievements";
import { storage } from "@/lib/storage";
import { useState, useEffect } from "react";
import { 
  Code, 
  BookOpen, 
  Briefcase, 
  Calendar, 
  ExternalLink, 
  Award,
  Plus,
  ArrowRight,
  Sparkles,
  ChevronRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";

export default function Dashboard() {
  const { achievements, isLoaded } = useAchievements();
  const [profile, setProfile] = useState(storage.getProfile());
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [tempName, setTempName] = useState("");

  useEffect(() => {
    // Check if the user is a "Guest" and show onboarding if so
    if (profile.name === "Guest Student") {
      setIsOnboarding(true);
    }
  }, [profile.name]);

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempName.trim()) return;
    
    const newProfile = { ...profile, name: tempName.trim() };
    storage.saveProfile(newProfile);
    setProfile(newProfile);
    setIsOnboarding(false);
  };

  const getCount = (type: string) => achievements.filter(a => a.type === type).length;

  const stats = [
    { title: "Coding Platforms", count: getCount("coding"), icon: Code, color: "bg-blue-500", url: "/achievements/coding" },
    { title: "Courses Done", count: getCount("course"), icon: BookOpen, color: "bg-green-500", url: "/achievements/course" },
    { title: "Internships", count: getCount("internship"), icon: Briefcase, color: "bg-purple-500", url: "/achievements/internship" },
    { title: "Internal Events", count: getCount("internal_event"), icon: Calendar, color: "bg-orange-500", url: "/achievements/internal_event" },
    { title: "External Events", count: getCount("external_event"), icon: ExternalLink, color: "bg-pink-500", url: "/achievements/external_event" },
    { title: "Certificates", count: getCount("certificate"), icon: Award, color: "bg-indigo-500", url: "/achievements/certificate" },
  ];

  const chartData = stats.map(s => ({
    name: s.title,
    count: s.count,
    fill: `hsl(var(--primary))`
  }));

  if (!isLoaded) return null;

  // Onboarding View
  if (isOnboarding) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <Card className="max-w-md w-full border-none shadow-2xl glass animate-in fade-in zoom-in duration-500">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto bg-primary/10 p-4 rounded-full w-fit">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-3xl font-headline font-bold">Welcome!</CardTitle>
              <p className="text-muted-foreground">Let's start building your professional story. What should we call you?</p>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleOnboardingSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs uppercase tracking-widest font-bold">Your Full Name</Label>
                <Input 
                  id="name" 
                  placeholder="e.g. Alex Johnson" 
                  className="text-lg h-12"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <Button type="submit" className="w-full h-12 text-lg font-headline group">
                Go to Dashboard
                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Dashboard View
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-foreground">Welcome back, {profile.name}!</h1>
          <p className="text-muted-foreground mt-1">Here is a summary of your professional journey so far.</p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline" className="glass">
            <Link href="/portfolio">View Portfolio</Link>
          </Button>
          <Button asChild>
            <Link href="/achievements/coding">
              <Plus className="w-4 h-4 mr-2" />
              Add Achievement
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="group hover:shadow-lg transition-all duration-300 border-none shadow-sm glass overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 opacity-10 rounded-full ${stat.color}`} />
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-headline font-bold">{stat.count}</div>
              <Button asChild variant="link" className="p-0 h-auto text-xs mt-4 group-hover:translate-x-1 transition-transform">
                <Link href={stat.url} className="flex items-center">
                  View Details <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-sm glass">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Achievement Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm glass">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {achievements.length === 0 ? (
                <div className="text-center py-8">
                  <div className="bg-muted w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Sparkles className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground italic">No achievements yet. Start adding some!</p>
                </div>
              ) : (
                achievements.slice(-5).reverse().map((a) => (
                  <div key={a.id} className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0 group">
                    <div className="mt-1 p-1.5 bg-primary/10 rounded group-hover:bg-primary/20 transition-colors">
                      <Plus className="w-3 h-3 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium leading-tight">
                        Added {a.type.split("_").join(" ")}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
