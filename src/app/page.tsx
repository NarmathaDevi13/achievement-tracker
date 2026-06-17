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
  User as UserIcon,
  Calendar,
  ExternalLink
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ResponsiveContainer, BarChart, XAxis, YAxis, Bar, Cell, Tooltip } from "recharts";
import { collection, query } from "firebase/firestore";

export default function Dashboard() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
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
    { title: "Internal", count: getCount("internal_event"), icon: Calendar, url: "/achievements/internal_event" },
    { title: "External", count: getCount("external_event"), icon: ExternalLink, url: "/achievements/external_event" },
    { title: "Certs", count: getCount("certificate"), icon: Award, url: "/achievements/certificate" },
  ];

  const chartData = stats.map(s => ({
    name: s.title,
    count: s.count,
    fill: `hsl(var(--primary))`
  }));

  const handleSignOut = () => {
    localStorage.removeItem('student_id');
    localStorage.removeItem('student_name');
    router.push("/login");
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-foreground">Welcome, {user.displayName}!</h1>
          <div className="flex items-center gap-2 text-muted-foreground mt-1">
            <UserIcon className="w-4 h-4" />
            <span>Active Achievement Tracker Session</span>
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

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="group hover:shadow-lg transition-all duration-300 border-none shadow-sm glass relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between p-4 pb-2">
              <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-headline font-bold">{stat.count}</div>
              <Button asChild variant="link" className="p-0 h-auto text-[10px] mt-2 group-hover:translate-x-1 transition-transform">
                <Link href={stat.url} className="flex items-center">
                  Manage <ArrowRight className="w-3 h-3 ml-1" />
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
                  <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: 'var(--radius)', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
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
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-2">
                  <div className="bg-primary/5 p-3 rounded-full">
                    <Award className="w-8 h-8 text-primary/20" />
                  </div>
                  <p className="text-sm text-muted-foreground italic">No activity yet. Start by adding an achievement!</p>
                </div>
              ) : (
                achievements.slice(0, 6).reverse().map((a) => (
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