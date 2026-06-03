import { Link } from "wouter";
import { Loader2, Users, Briefcase, FileText, Shield, UserX, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/DashboardLayout";
import { useGetAdminDashboard } from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function AdminDashboard() {
  const { data, isLoading } = useGetAdminDashboard();
  const d = data as any;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Platform overview</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Users", value: d?.totalUsers ?? 0, icon: Users, color: "text-blue-600 bg-blue-50", href: BASE + "/admin/users" },
                { label: "Recruiters", value: d?.totalRecruiters ?? 0, icon: Shield, color: "text-purple-600 bg-purple-50", href: BASE + "/admin/users?role=recruiter" },
                { label: "Job Seekers", value: d?.totalJobSeekers ?? 0, icon: Users, color: "text-teal-600 bg-teal-50", href: BASE + "/admin/users?role=jobseeker" },
                { label: "Active Jobs", value: d?.activeJobs ?? 0, icon: Briefcase, color: "text-green-600 bg-green-50", href: BASE + "/admin/jobs" },
                { label: "Total Jobs", value: d?.totalJobs ?? 0, icon: Briefcase, color: "text-indigo-600 bg-indigo-50", href: BASE + "/admin/jobs" },
                { label: "Applications", value: d?.totalApplications ?? 0, icon: FileText, color: "text-orange-600 bg-orange-50", href: BASE + "/admin/users" },
                { label: "Suspended", value: d?.suspendedUsers ?? 0, icon: UserX, color: "text-red-600 bg-red-50", href: BASE + "/admin/users?status=suspended" },
              ].map((stat, i) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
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

            {(d?.recentActivity ?? []).length > 0 && (
              <div className="bg-white rounded-xl border">
                <div className="p-5 border-b">
                  <h2 className="font-semibold">Recent Activity</h2>
                </div>
                <div className="divide-y">
                  {(d?.recentActivity ?? []).map((a: any) => (
                    <div key={a.id} className="p-4 flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      <p className="text-sm text-muted-foreground flex-1">{a.description}</p>
                      <span className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
