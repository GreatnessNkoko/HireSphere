import { Link } from "wouter";
import { Loader2, Building2, MapPin, BookmarkX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import { useGetSavedJobs } from "@workspace/api-client-react";
import { useUnsaveJob } from "@/lib/api";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function SavedJobs() {
  const { data: savedJobs, isLoading, refetch } = useGetSavedJobs();
  const unsaveJob = useUnsaveJob();

  const handleUnsave = async (e: React.MouseEvent, jobId: number) => {
    e.preventDefault();
    await unsaveJob.mutateAsync({ jobId: String(jobId) });
    refetch();
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold">Saved Jobs</h1>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {(savedJobs ?? []).length === 0 ? (
              <div className="bg-white rounded-xl border p-12 text-center">
                <p className="text-muted-foreground mb-3">No saved jobs yet</p>
                <Link href={BASE + "/jobs"}><Button>Browse Jobs</Button></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {(savedJobs ?? []).map((job: any) => (
                  <Link key={job.id} href={`${BASE}/jobs/${job.id}`}>
                    <div className="bg-white rounded-xl border p-4 hover:border-primary hover:shadow-sm transition-all cursor-pointer group">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="h-11 w-11 rounded-lg bg-primary/8 border flex items-center justify-center overflow-hidden flex-shrink-0">
                            {job.companyLogo ? <img src={job.companyLogo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-5 w-5 text-primary/60" />}
                          </div>
                          <div>
                            <h3 className="font-semibold group-hover:text-primary transition-colors">{job.title}</h3>
                            <p className="text-sm text-muted-foreground">{job.companyName}</p>
                            <div className="flex gap-2 mt-1">
                              <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{job.location}</span>
                              <Badge variant="secondary" className="text-xs capitalize">{job.employmentType?.replace("-", " ")}</Badge>
                              {job.salary && <span className="text-xs text-accent font-medium">{job.salary}</span>}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={e => handleUnsave(e, job.id)}
                          className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          title="Remove"
                        >
                          <BookmarkX className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
