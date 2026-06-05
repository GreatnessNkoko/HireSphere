import { type ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import {
  LayoutDashboard, User, FileText, Bookmark, Bell, Settings,
  Briefcase, PlusCircle, Users, Building2, Shield, ChevronLeft, ChevronRight,
  BarChart3, UserCheck,
} from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

function jobSeekerNav(): NavItem[] {
  return [
    { href: BASE + "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: BASE + "/profile", label: "My Profile", icon: User },
    { href: BASE + "/applications", label: "Applications", icon: FileText },
    { href: BASE + "/saved-jobs", label: "Saved Jobs", icon: Bookmark },
    { href: BASE + "/notifications", label: "Notifications", icon: Bell },
    { href: BASE + "/settings", label: "Settings", icon: Settings },
  ];
}

function recruiterNav(): NavItem[] {
  return [
    { href: BASE + "/recruiter/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: BASE + "/recruiter/jobs", label: "My Jobs", icon: Briefcase },
    { href: BASE + "/recruiter/create-job", label: "Post Job", icon: PlusCircle },
    { href: BASE + "/recruiter/applicants", label: "Applicants", icon: Users },
    { href: BASE + "/recruiter/company", label: "Company", icon: Building2 },
    { href: BASE + "/notifications", label: "Notifications", icon: Bell },
    { href: BASE + "/settings", label: "Settings", icon: Settings },
  ];
}

function adminNav(): NavItem[] {
  return [
    { href: BASE + "/admin", label: "Dashboard", icon: Shield },
    { href: BASE + "/admin/users", label: "Users", icon: UserCheck },
    { href: BASE + "/admin/jobs", label: "Jobs", icon: Briefcase },
    { href: BASE + "/settings", label: "Settings", icon: Settings },
  ];
}

interface Props { children: ReactNode; }

export default function DashboardLayout({ children }: Props) {
  const { isJobSeeker, isRecruiter, isAdmin } = useAuth();
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const nav = isAdmin ? adminNav() : isRecruiter ? recruiterNav() : jobSeekerNav();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        {/* Sidebar */}
        <motion.aside
          animate={{ width: collapsed ? 64 : 240 }}
          transition={{ duration: 0.2 }}
          className="min-h-[calc(100vh-80px)] bg-sidebar text-sidebar-foreground flex flex-col py-4 overflow-hidden flex-shrink-0 relative"
        >
          <div className="flex-1 space-y-1 px-2">
            {nav.map(item => {
              const active = location === item.href || (item.href !== BASE + "/" && location.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer overflow-hidden ${
                      active
                        ? "bg-primary text-white"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/20 hover:text-sidebar-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="whitespace-nowrap"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </motion.div>
                </Link>
              );
            })}
          </div>
          {/* Collapse button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-3 top-6 h-6 w-6 rounded-full bg-sidebar border border-sidebar-border flex items-center justify-center text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors shadow-sm"
          >
            {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </button>
        </motion.aside>

        {/* Main content */}
        <main className="flex-1 p-6 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
