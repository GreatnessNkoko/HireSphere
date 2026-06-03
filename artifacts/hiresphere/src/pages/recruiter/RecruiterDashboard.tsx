import { Link } from "wouter";
import { Loader2, Briefcase, Users, TrendingUp, XCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/DashboardLayout";
import { useGetRecruiterDashboard } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  reviewed: "bg-blue-100 text-blue-700",
  shortlisted: "bg-purple-100 text-purple-700",
  interview: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useGetRecruiterDashboard();
  const d = data as any;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl">
        <div>
          <h1 className="text-2xl font-bold">Recruiter Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Welcome back, {user?.name?.split(" ")[0]}</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Active Jobs", value: d?.activeJobsCount ?? 0, icon: Briefcase, color: "text-blue-600 bg-blue-50", href: BASE + "/recruiter/jobs" },
                { label: "Closed Jobs", value: d?.closedJobsCount ?? 0, icon: XCircle, color: "text-gray-600 bg-gray-50", href: BASE + "/recruiter/jobs" },
                { label: "Total Applicants", value: d?.totalApplications ?? 0, icon: Users, color: "text-purple-600 bg-purple-50", href: BASE + "/recruiter/applicants" },
                { label: "Jobs Listed", value: (d?.jobPerformance ?? []).length, icon: TrendingUp, color: "text-green-600 bg-green-50", href: BASE + "/recruiter/jobs" },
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

            {/* Applications by Status */}
            {(d?.applicationsByStatus ?? []).length > 0 && (
              <div className="bg-white rounded-xl border p-5">
                <h2 className="font-semibold mb-4">Applications by Status</h2>
                <div className="flex flex-wrap gap-3">
                  {(d?.applicationsByStatus ?? []).map((s: any) => (
                    <div key={s.status} className={`px-3 py-1.5 rounded-full text-sm font-medium ${STATUS_COLORS[s.status] ?? "bg-gray-100 text-gray-600"}`}>
                      {s.status}: {s.count}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Job Performance */}
            <div className="bg-white rounded-xl border">
              <div className="flex items-center justify-between p-5 border-b">
                <h2 className="font-semibold">Job Performance</h2>
                <Link href={BASE + "/recruiter/jobs"}><Button variant="ghost" size="sm">Manage <ArrowRight className="h-3.5 w-3.5 ml-1" /></Button></Link>
              </div>
              <div className="divide-y">
                {(d?.jobPerformance ?? []).length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-muted-foreground text-sm mb-3">No jobs posted yet</p>
                    <Link href={BASE + "/recruiter/create-job"}><Button size="sm">Post a Job</Button></Link>
                  </div>
                ) : (
                  (d?.jobPerformance ?? []).map((j: any) => (
                    <div key={j.jobId} className="flex items-center justify-between p-4">
                      <div>
                        <p className="text-sm font-medium">{j.title}</p>
                        <p className="text-xs text-muted-foreground">{j.applicantsCount} applicant{j.applicantsCount !== 1 ? "s" : ""}</p>
                      </div>
                      <Badge variant={j.status === "open" ? "default" : "secondary"} className="capitalize">{j.status}</Badge>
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
