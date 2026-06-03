import { useState } from "react";
import { Loader2, Search, Trash2, Building2, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DashboardLayout from "@/components/DashboardLayout";
import { useAdminListJobs } from "@workspace/api-client-react";
import { useAdminDeleteJob } from "@/lib/api";

export default function AdminJobs() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useAdminListJobs({
    q: q || undefined,
    status: status as any || undefined,
    page: String(page),
  });
  const d = data as any;

  const deleteJob = useAdminDeleteJob();

  const handleDelete = async (jobId: number) => {
    if (!confirm("Delete this job posting?")) return;
    await deleteJob.mutateAsync({ id: String(jobId) });
    refetch();
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl space-y-4">
        <h1 className="text-2xl font-bold">Job Management</h1>

        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-48 flex items-center gap-2 bg-white border rounded-lg px-3 h-9">
            <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <Input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Search jobs..." className="border-0 shadow-none h-full p-0 focus-visible:ring-0 text-sm" />
          </div>
          <Select value={status || "all"} onValueChange={v => { setStatus(v === "all" ? "" : v); setPage(1); }}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="All statuses" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="bg-white rounded-xl border divide-y">
              {(d?.jobs ?? []).length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">No jobs found</div>
              ) : (
                (d?.jobs ?? []).map((job: any) => (
                  <div key={job.id} className="flex items-center justify-between p-4 gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-lg bg-primary/8 border flex items-center justify-center overflow-hidden flex-shrink-0">
                        {job.companyLogo ? <img src={job.companyLogo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-4 w-4 text-primary/60" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm">{job.title}</p>
                        <div className="flex gap-2 text-xs text-muted-foreground">
                          <span>{job.companyName}</span>
                          <span className="flex items-center gap-0.5"><MapPin className="h-3 w-3" />{job.location}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-muted-foreground">{job.applicantsCount} applicants</span>
                      <Badge variant={job.status === "open" ? "default" : "secondary"} className="text-xs capitalize">{job.status}</Badge>
                      <button onClick={() => handleDelete(job.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive/60 hover:text-destructive transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {d && d.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{d.total} jobs total</p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                  <span className="text-sm text-muted-foreground">{page} / {d.totalPages}</span>
                  <Button variant="outline" size="sm" disabled={page >= d.totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
