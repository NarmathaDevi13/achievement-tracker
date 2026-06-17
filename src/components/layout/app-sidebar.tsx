"use client";

import { 
  LayoutDashboard, 
  Code, 
  BookOpen, 
  Briefcase, 
  Calendar, 
  ExternalLink, 
  Award, 
  UserCircle, 
  Moon, 
  Sun,
  Layers,
  LogOut,
  User
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useUser } from "@/firebase";

const menuItems = [
  { title: "Dashboard", icon: LayoutDashboard, url: "/" },
  { title: "Projects", icon: Layers, url: "/achievements/project" },
  { title: "Coding Platforms", icon: Code, url: "/achievements/coding" },
  { title: "Online Courses", icon: BookOpen, url: "/achievements/course" },
  { title: "Internships", icon: Briefcase, url: "/achievements/internship" },
  { title: "Internal Events", icon: Calendar, url: "/achievements/internal_event" },
  { title: "External Events", icon: ExternalLink, url: "/achievements/external_event" },
  { title: "Certificates", icon: Award, url: "/achievements/certificate" },
  { title: "View Portfolio", icon: UserCircle, url: "/portfolio" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUser();
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setIsDarkMode(isDark);
  }, []);

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle("dark");
    setIsDarkMode(!isDarkMode);
  };

  const handleSignOut = () => {
    localStorage.removeItem('student_id');
    localStorage.removeItem('student_name');
    router.push("/login");
    window.dispatchEvent(new Event('storage'));
  };

  const isAuthPage = pathname === "/login" || pathname === "/signup";
  if (!user && !isAuthPage) return null;
  if (isAuthPage) return null;

  return (
    <Sidebar className="no-print">
      <SidebarHeader className="p-4 border-b border-sidebar-border/50 bg-sidebar">
        <div className="flex items-center gap-2">
          <div className="bg-primary p-2 rounded-lg">
            <Award className="text-primary-foreground w-6 h-6" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight text-white">Achievement Tracker</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/60 font-medium">Main Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.url}
                    tooltip={item.title}
                  >
                    <Link href={item.url} className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t border-sidebar-border/50 space-y-3 bg-sidebar/50">
        {user && (
          <div className="px-2 py-3 mb-2 rounded-lg bg-sidebar-accent/30 border border-sidebar-border/30">
            <div className="flex items-center gap-3">
              <div className="bg-primary/20 p-1.5 rounded-full">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold truncate text-sidebar-foreground">{user.displayName}</p>
                <p className="text-[10px] truncate text-sidebar-foreground/60">Active Student</p>
              </div>
            </div>
          </div>
        )}
        <button 
          onClick={toggleDarkMode}
          className="flex items-center gap-3 w-full p-2.5 rounded-lg hover:bg-sidebar-accent transition-colors text-sidebar-foreground"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          <span className="text-sm font-medium">{isDarkMode ? "Light Mode" : "Dark Mode"}</span>
        </button>
        {user && (
          <button 
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full p-2.5 rounded-lg bg-destructive/10 hover:bg-destructive/20 transition-colors text-destructive border border-destructive/20"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Sign Out</span>
          </button>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
