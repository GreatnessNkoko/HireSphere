import { Link } from "wouter";
import { Loader2, Building2, MapPin, Calendar, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import { useListMyApplications } from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  reviewed: "bg-blue-50 text-blue-700 border-blue-200",
  shortlisted: "bg-purple-50 text-purple-700 border-purple-200",
  interview: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  withdrawn: "bg-gray-50 text-gray-600 border-gray-200",
};

export default function Applications() {
  const { data: applications, isLoading } = useListMyApplications();

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">My Applications</h1>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {(applications ?? []).length === 0 ? (
              <div className="bg-white rounded-xl border p-12 text-center">
                <p className="text-muted-foreground mb-3">You haven't applied to any jobs yet</p>
                <Link href={BASE + "/jobs"}><Button>Browse Jobs</Button></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {(applications ?? []).map((app: any) => (
                  <div key={app.id} className="bg-white rounded-xl border p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="h-11 w-11 rounded-lg bg-primary/8 border flex items-center justify-center overflow-hidden flex-shrink-0">
                          {app.job?.companyLogo ? <img src={app.job.companyLogo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-5 w-5 text-primary/60" />}
                        </div>
                        <div>
                          <h3 className="font-semibold">{app.job?.title}</h3>
                          <p className="text-sm text-muted-foreground">{app.job?.companyName}</p>
                          <div className="flex gap-3 mt-1">
                            {app.job?.location && <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{app.job.location}</span>}
                            <span className="flex items-center gap-1 text-xs text-muted-foreground"><Calendar className="h-3 w-3" />{new Date(app.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={`text-xs border ${STATUS_STYLES[app.status] ?? ""}`}>{app.status}</Badge>
                        <Link href={`${BASE}/jobs/${app.jobId}`}>
                          <Button variant="ghost" size="sm" className="h-7 text-xs"><Eye className="h-3 w-3 mr-1" />View Job</Button>
                        </Link>
                      </div>
                    </div>
                    {app.recruiterFeedback && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs text-muted-foreground font-medium mb-0.5">Recruiter Feedback</p>
                        <p className="text-sm text-muted-foreground">{app.recruiterFeedback}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
