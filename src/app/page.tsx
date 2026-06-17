"use client";

import { useAchievements } from "@/hooks/use-achievements";
import { 
  Code, 
  BookOpen, 
  Briefcase, 
  Calendar, 
  ExternalLink, 
  Award,
  Plus,
  ArrowRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart";
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";

export default function Dashboard() {
  const { achievements, isLoaded } = useAchievements();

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

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold text-foreground">Welcome back, Student!</h1>
          <p className="text-muted-foreground mt-1">Here is a summary of your professional journey so far.</p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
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
                <p className="text-sm text-muted-foreground italic text-center py-8">No achievements yet. Start adding some!</p>
              ) : (
                achievements.slice(-5).reverse().map((a) => (
                  <div key={a.id} className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0">
                    <div className="mt-1 p-1.5 bg-primary/10 rounded">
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
