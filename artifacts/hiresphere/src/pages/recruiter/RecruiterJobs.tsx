import { Link } from "wouter";
import { Loader2, Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import { useListRecruiterJobs } from "@workspace/api-client-react";
import { useDeleteJob, useUpdateJobStatus } from "@/lib/api";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function RecruiterJobs() {
  const { data: jobs, isLoading, refetch } = useListRecruiterJobs();
  const deleteJob = useDeleteJob();
  const updateStatus = useUpdateJobStatus();

  const handleToggle = async (jobId: number, current: string) => {
    await updateStatus.mutateAsync({ id: String(jobId), data: { status: current === "open" ? "closed" : "open" } });
    refetch();
  };

  const handleDelete = async (jobId: number) => {
    if (!confirm("Delete this job? This cannot be undone.")) return;
    await deleteJob.mutateAsync({ id: String(jobId) });
    refetch();
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">My Jobs</h1>
          <Link href={BASE + "/recruiter/create-job"}>
            <Button><Plus className="h-4 w-4 mr-2" />Post New Job</Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {(jobs ?? []).length === 0 ? (
              <div className="bg-white rounded-xl border p-12 text-center">
                <p className="text-muted-foreground mb-3">No jobs posted yet</p>
                <Link href={BASE + "/recruiter/create-job"}><Button>Post First Job</Button></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {(jobs ?? []).map((job: any) => (
                  <div key={job.id} className="bg-white rounded-xl border p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold">{job.title}</h3>
                          <Badge variant={job.status === "open" ? "default" : "secondary"} className="capitalize text-xs">{job.status}</Badge>
                        </div>
                        <div className="flex gap-3 mt-1.5 flex-wrap">
                          <span className="text-sm text-muted-foreground">{job.location}</span>
                          <span className="text-sm text-muted-foreground capitalize">{job.employmentType?.replace("-", " ")}</span>
                          <span className="flex items-center gap-1 text-sm text-muted-foreground"><Users className="h-3.5 w-3.5" />{job.applicantsCount ?? 0}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Link href={`${BASE}/recruiter/applicants?jobId=${job.id}`}>
                          <Button variant="ghost" size="sm" className="text-xs"><Users className="h-3.5 w-3.5 mr-1" />Applicants</Button>
                        </Link>
                        <Link href={`${BASE}/recruiter/edit-job/${job.id}`}>
                          <button className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                            <Pencil className="h-4 w-4" />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleToggle(job.id, job.status)}
                          className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground"
                        >
                          {job.status === "open" ? <ToggleRight className="h-5 w-5 text-green-600" /> : <ToggleLeft className="h-5 w-5" />}
                        </button>
                        <button onClick={() => handleDelete(job.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive/70 hover:text-destructive transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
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
