"use client";

import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/firebase";

import { useFirestore, useCollection } from "@/firebase";
import { useRouter } from "next/navigation";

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
  ExternalLink,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import {
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  Bar,
  Cell,
  Tooltip,
} from "recharts";

import { collection, query } from "firebase/firestore";

export default function Dashboard() {
  const router = useRouter();
  const db = useFirestore();

  // ✅ FIXED AUTH (replaces useUser)
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Firestore data
  const achievementsQuery = useMemo(() => {
    if (!db || !user) return null;
    return query(collection(db, "students", user.uid, "achievements"));
  }, [db, user]);

  const { data: achievements, loading: dataLoading } =
    useCollection(achievementsQuery);

  // Debug
  useEffect(() => {
    console.log("user:", user);
    console.log("loading:", loading);
  }, [user, loading]);

  // Loading state
  if (loading || dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <div style={{ padding: "20px" }}>
        <h2>Not logged in</h2>
        <p>Please go to login page</p>
        <Button onClick={() => router.push("/login")}>
          Go to Login
        </Button>
      </div>
    );
  }

  // Counts
  const getCount = (type: string) =>
    achievements?.filter((a: any) => a.type === type).length || 0;

  const stats = [
    { title: "Projects", count: getCount("project"), icon: Layers, url: "/achievements/project" },
    { title: "Coding", count: getCount("coding"), icon: Code, url: "/achievements/coding" },
    { title: "Courses", count: getCount("course"), icon: BookOpen, url: "/achievements/course" },
    { title: "Internships", count: getCount("internship"), icon: Briefcase, url: "/achievements/internship" },
    { title: "Internal", count: getCount("internal_event"), icon: Calendar, url: "/achievements/internal_event" },
    { title: "External", count: getCount("external_event"), icon: ExternalLink, url: "/achievements/external_event" },
    { title: "Certs", count: getCount("certificate"), icon: Award, url: "/achievements/certificate" },
  ];

  const chartData = stats.map((s) => ({
    name: s.title,
    count: s.count,
    fill: `hsl(var(--primary))`,
  }));

  // Logout
  const handleSignOut = async () => {
    await auth.signOut();
    router.push("/login");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-foreground">
            Welcome, {user?.email}
          </h1>
          <div className="flex items-center gap-2 text-muted-foreground mt-1">
            <UserIcon className="w-4 h-4" />
            <span>Active Achievement Tracker Session</span>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>

          <Button asChild>
            <Link href="/achievements/project">
              <Plus className="w-4 h-4 mr-2" />
              Add Project
            </Link>
          </Button>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="p-4 pb-2 flex justify-between">
              <CardTitle className="text-xs uppercase text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>

            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold">{stat.count}</div>

              <Button asChild variant="link" className="p-0 mt-2">
                <Link href={stat.url}>
                  Manage <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Achievement Distribution</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count">
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>

          <CardContent>
            {!achievements || achievements.length === 0 ? (
              <p>No activity yet.</p>
            ) : (
              achievements.slice(0, 5).map((a: any) => (
                <div key={a.id} className="mb-2">
                  Added {a.type}
                </div>
              ))
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}