import { useState } from "react";
import { useSearch } from "wouter";
import { Loader2, User, Mail, Phone, FileText, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DashboardLayout from "@/components/DashboardLayout";
import { useListRecruiterJobs, useListJobApplicants } from "@workspace/api-client-react";
import { useUpdateApplicationStatus } from "@/lib/api";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  reviewed: "bg-blue-50 text-blue-700 border-blue-200",
  shortlisted: "bg-purple-50 text-purple-700 border-purple-200",
  interview: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

export default function Applicants() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialJobId = params.get("jobId") ?? "";
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const { data: jobs } = useListRecruiterJobs();
  const { data: applicants, isLoading, refetch } = useListJobApplicants(
    selectedJobId ? Number(selectedJobId) : 0,
    { query: { enabled: !!selectedJobId && selectedJobId !== "0" } as any }
  );
  const updateStatus = useUpdateApplicationStatus();
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const handleStatusChange = async (appId: number, status: string) => {
    setUpdatingId(appId);
    await updateStatus.mutateAsync({ id: String(appId), data: { status } });
    refetch();
    setUpdatingId(null);
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl space-y-4">
        <h1 className="text-2xl font-bold">Applicants</h1>

        <div className="flex items-center gap-3">
          <Select value={selectedJobId} onValueChange={setSelectedJobId}>
            <SelectTrigger className="w-72">
              <SelectValue placeholder="Select a job..." />
            </SelectTrigger>
            <SelectContent>
              {(jobs ?? []).map((j: any) => <SelectItem key={j.id} value={String(j.id)}>{j.title}</SelectItem>)}
            </SelectContent>
          </Select>
          {selectedJobId && (
            <Button variant="ghost" size="sm" onClick={() => setSelectedJobId("")}>
              <X className="h-4 w-4 mr-1" />Clear
            </Button>
          )}
        </div>

        {!selectedJobId ? (
          <div className="bg-white rounded-xl border p-12 text-center">
            <p className="text-muted-foreground">Select a job to view applicants</p>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {(applicants ?? []).length === 0 ? (
              <div className="bg-white rounded-xl border p-12 text-center">
                <p className="text-muted-foreground">No applicants yet for this job</p>
              </div>
            ) : (
              <div className="space-y-3">
                {(applicants ?? []).map((app: any) => (
                  <div key={app.applicationId} className="bg-white rounded-xl border p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold overflow-hidden flex-shrink-0">
                          {app.profilePicture
                            ? <img src={app.profilePicture} alt="" className="h-full w-full object-cover" />
                            : (app.applicantName?.charAt(0) ?? <User className="h-5 w-5" />)}
                        </div>
                        <div>
                          <p className="font-semibold">{app.applicantName}</p>
                          <div className="flex gap-3 mt-0.5 flex-wrap">
                            {app.applicantEmail && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Mail className="h-3 w-3" />{app.applicantEmail}</span>}
                            {app.applicantPhone && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Phone className="h-3 w-3" />{app.applicantPhone}</span>}
                          </div>
                          {app.skills?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {app.skills.slice(0, 5).map((s: string) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                            </div>
                          )}
                          {app.coverLetter && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{app.coverLetter}</p>}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <Badge className={`text-xs border ${STATUS_COLORS[app.status] ?? ""}`}>{app.status}</Badge>
                        {app.resumeUrl && (
                          <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer">
                            <Button variant="ghost" size="sm" className="text-xs h-7"><FileText className="h-3 w-3 mr-1" />Resume</Button>
                          </a>
                        )}
                        <Select
                          value={app.status}
                          onValueChange={v => handleStatusChange(app.applicationId, v)}
                          disabled={updatingId === app.applicationId}
                        >
                          <SelectTrigger className="h-7 text-xs w-32"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {["reviewed", "shortlisted", "interview", "rejected"].map(s => (
                              <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
