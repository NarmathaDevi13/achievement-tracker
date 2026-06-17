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
  ChevronRight,
  Layers
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { 
  ChartContainer, 
} from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";

export default function Dashboard() {
  const { achievements, isLoaded } = useAchievements();
  const [profile, setProfile] = useState(storage.getProfile());
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [tempName, setTempName] = useState("");

  useEffect(() => {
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
    { title: "Projects", count: getCount("project"), icon: Layers, color: "bg-cyan-500", url: "/achievements/project" },
    { title: "Coding", count: getCount("coding"), icon: Code, color: "bg-blue-500", url: "/achievements/coding" },
    { title: "Courses", count: getCount("course"), icon: BookOpen, color: "bg-green-500", url: "/achievements/course" },
    { title: "Internships", count: getCount("internship"), icon: Briefcase, color: "bg-purple-500", url: "/achievements/internship" },
    { title: "Certificates", count: getCount("certificate"), icon: Award, color: "bg-indigo-500", url: "/achievements/certificate" },
  ];

  const chartData = stats.map(s => ({
    name: s.title,
    count: s.count,
    fill: `hsl(var(--primary))`
  }));

  if (!isLoaded) return null;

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
              <p className="text-muted-foreground">Let's build your professional story. What's your name?</p>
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
                Enter Dashboard
                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-foreground">Welcome, {profile.name}!</h1>
          <p className="text-muted-foreground mt-1">Track your progress and build your professional portfolio.</p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline" className="glass">
            <Link href="/portfolio">View Portfolio</Link>
          </Button>
          <Button asChild>
            <Link href="/achievements/project">
              <Plus className="w-4 h-4 mr-2" />
              Add Project
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="group hover:shadow-lg transition-all duration-300 border-none shadow-sm glass relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-headline font-bold">{stat.count}</div>
              <Button asChild variant="link" className="p-0 h-auto text-[10px] mt-2 group-hover:translate-x-1 transition-transform">
                <Link href={stat.url} className="flex items-center">
                  View <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-sm glass">
          <CardHeader>
            <CardTitle className="font-headline text-xl">Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} />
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
                <p className="text-sm text-muted-foreground italic text-center py-8">No activity yet.</p>
              ) : (
                achievements.slice(-6).reverse().map((a) => (
                  <div key={a.id} className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0">
                    <div className="mt-1 p-1 bg-primary/10 rounded">
                      <Plus className="w-3 h-3 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Added {a.type.split("_").join(" ")}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</p>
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
