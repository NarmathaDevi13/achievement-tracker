"use client";

import { useUser, useFirestore, useCollection } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { 
  Code, 
  BookOpen, 
  Briefcase, 
  Award,
  Plus,
  ArrowRight,
  Layers,
  LogOut,
  Mail
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ResponsiveContainer, BarChart, XAxis, YAxis, Bar, Cell } from "recharts";
import { collection, query } from "firebase/firestore";
import { useAuth } from "@/firebase";
import { signOut } from "firebase/auth";

export default function Dashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();

  const achievementsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "students", user.uid, "achievements"));
  }, [db, user]);

  const { data: achievements, loading: dataLoading } = useCollection(achievementsQuery);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return null;

  const getCount = (type: string) => achievements?.filter(a => a.type === type).length || 0;

  const stats = [
    { title: "Projects", count: getCount("project"), icon: Layers, url: "/achievements/project" },
    { title: "Coding", count: getCount("coding"), icon: Code, url: "/achievements/coding" },
    { title: "Courses", count: getCount("course"), icon: BookOpen, url: "/achievements/course" },
    { title: "Internships", count: getCount("internship"), icon: Briefcase, url: "/achievements/internship" },
    { title: "Certificates", count: getCount("certificate"), icon: Award, url: "/achievements/certificate" },
  ];

  const chartData = stats.map(s => ({
    name: s.title,
    count: s.count,
    fill: `hsl(var(--primary))`
  }));

  const handleSignOut = () => {
    if (auth) {
      signOut(auth).then(() => router.push("/login"));
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-foreground">Welcome, {user.displayName || "Student"}!</h1>
          <div className="flex items-center gap-2 text-muted-foreground mt-1">
            <Mail className="w-4 h-4" />
            <span>{user.email}</span>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-muted-foreground">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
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
              {!achievements || achievements.length === 0 ? (
                <p className="text-sm text-muted-foreground italic text-center py-8">No activity yet.</p>
              ) : (
                achievements.slice(-6).reverse().map((a) => (
                  <div key={a.id} className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0">
                    <div className="mt-1 p-1 bg-primary/10 rounded">
                      <Plus className="w-3 h-3 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Added {a.type.split("_").join(" ")}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : 'Just now'}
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
