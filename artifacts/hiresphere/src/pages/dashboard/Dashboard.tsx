import { Link } from "wouter";
import { FileText, Bookmark, Bell, TrendingUp, Loader2, ArrowRight, Building2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import DashboardLayout from "@/components/DashboardLayout";
import { useGetJobSeekerDashboard } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  reviewed: "bg-blue-100 text-blue-700",
  shortlisted: "bg-purple-100 text-purple-700",
  interview: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  withdrawn: "bg-gray-100 text-gray-600",
};

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useGetJobSeekerDashboard();
  const d = data as any;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">Here's your job search overview</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Applications", value: d?.applicationsCount ?? 0, icon: FileText, color: "text-blue-600 bg-blue-50", href: BASE + "/applications" },
                { label: "Saved Jobs", value: d?.savedJobsCount ?? 0, icon: Bookmark, color: "text-purple-600 bg-purple-50", href: BASE + "/saved-jobs" },
                { label: "Notifications", value: d?.unreadNotifications ?? 0, icon: Bell, color: "text-orange-600 bg-orange-50", href: BASE + "/notifications" },
                { label: "Profile Score", value: `${d?.profileCompletion ?? 0}%`, icon: TrendingUp, color: "text-green-600 bg-green-50", href: BASE + "/profile" },
              ].map((stat, i) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link href={stat.href}>
                    <div className="bg-white rounded-xl border p-4 hover:border-primary hover:shadow-sm transition-all cursor-pointer">
                      <div className={`h-9 w-9 rounded-lg flex items-center justify-center mb-3 ${stat.color}`}>
                        <stat.icon className="h-4 w-4" />
                      </div>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Profile Completion */}
            <div className="bg-white rounded-xl border p-5">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold">Profile Completion</h2>
                <span className="text-sm font-semibold text-primary">{d?.profileCompletion ?? 0}%</span>
              </div>
              <Progress value={d?.profileCompletion ?? 0} className="h-2 mb-3" />
              {(d?.profileCompletion ?? 0) < 100 && (
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Complete your profile to get noticed by recruiters</span>
                  <Link href={BASE + "/profile"}>
                    <Button variant="link" size="sm" className="h-auto p-0">Update <ArrowRight className="h-3 w-3 ml-1" /></Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Recent Applications */}
            <div className="bg-white rounded-xl border">
              <div className="flex items-center justify-between p-5 border-b">
                <h2 className="font-semibold">Recent Applications</h2>
                <Link href={BASE + "/applications"}>
                  <Button variant="ghost" size="sm">View all <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button>
                </Link>
              </div>
              <div className="divide-y">
                {(d?.recentApplications ?? []).length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-muted-foreground text-sm">No applications yet</p>
                    <Link href={BASE + "/jobs"}><Button size="sm" className="mt-3">Browse Jobs</Button></Link>
                  </div>
                ) : (
                  (d?.recentApplications ?? []).map((app: any) => (
                    <div key={app.id} className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-primary/8 border flex items-center justify-center overflow-hidden">
                          {app.job?.companyLogo ? <img src={app.job.companyLogo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-4 w-4 text-primary/60" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{app.job?.title}</p>
                          <p className="text-xs text-muted-foreground">{app.job?.companyName}</p>
                        </div>
                      </div>
                      <Badge className={`text-xs border-0 ${STATUS_COLORS[app.status] ?? ""}`}>{app.status}</Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
