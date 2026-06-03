import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { Loader2, MapPin, Clock, Briefcase, Building2, Bookmark, BookmarkCheck, ArrowLeft, DollarSign, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import Navbar from "@/components/Navbar";
import { useGetJob } from "@workspace/api-client-react";
import { useSaveJob, useUnsaveJob, useApplyToJob } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function JobDetail() {
  const { id } = useParams();
  const { isAuthenticated, isJobSeeker, user } = useAuth();
  const [, setLocation] = useLocation();
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState(false);

  const { data: job, isLoading, refetch } = useGetJob(Number(id));
  const saveJob = useSaveJob();
  const unsaveJob = useUnsaveJob();
  const applyMutation = useApplyToJob();

  if (isLoading) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
    </div>
  );
  if (!job) return (
    <div className="min-h-screen bg-background"><Navbar />
      <div className="text-center py-20"><p className="text-muted-foreground">Job not found</p></div>
    </div>
  );

  const jobData = job as any;

  const handleSave = async () => {
    if (!isAuthenticated) { setLocation(BASE + "/login"); return; }
    if (jobData.isSaved) await unsaveJob.mutateAsync({ jobId: String(jobData.id) });
    else await saveJob.mutateAsync({ jobId: String(jobData.id) });
    refetch();
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError("");
    try {
      await applyMutation.mutateAsync({ id: String(jobData.id), data: { coverLetter, resumeUrl: (user as any)?.resumeUrl } });
      setApplySuccess(true);
      setTimeout(() => { setApplyOpen(false); setApplySuccess(false); }, 2000);
      refetch();
    } catch (err: any) {
      setApplyError(err?.data?.error ?? err?.message ?? "Application failed");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href={BASE + "/jobs"}>
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Jobs
          </button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-xl bg-primary/8 border flex items-center justify-center overflow-hidden flex-shrink-0">
                    {jobData.company?.logo
                      ? <img src={jobData.company.logo} alt="" className="h-full w-full object-cover" />
                      : <Building2 className="h-7 w-7 text-primary/60" />}
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">{jobData.title}</h1>
                    <p className="text-muted-foreground">{jobData.companyName}</p>
                  </div>
                </div>
                <button onClick={handleSave} className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
                  {jobData.isSaved ? <BookmarkCheck className="h-5 w-5 text-primary" /> : <Bookmark className="h-5 w-5" />}
                </button>
              </div>

              <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{jobData.location}</span>
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground capitalize"><Briefcase className="h-4 w-4" />{jobData.employmentType?.replace("-", " ")}</span>
                {jobData.salary && <span className="flex items-center gap-1.5 text-sm text-accent font-medium"><DollarSign className="h-4 w-4" />{jobData.salary}</span>}
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="h-4 w-4" />{new Date(jobData.createdAt).toLocaleDateString()}</span>
              </div>

              {jobData.description && (
                <div className="mt-5">
                  <h2 className="font-semibold text-base mb-2">Job Description</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{jobData.description}</p>
                </div>
              )}

              {jobData.requirements && jobData.requirements.length > 0 && (
                <div className="mt-5">
                  <h2 className="font-semibold text-base mb-2">Requirements</h2>
                  <ul className="space-y-1.5">
                    {jobData.requirements.map((r: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <ChevronRight className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />{r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border p-5">
              {jobData.status === "closed" ? (
                <div className="text-center py-2">
                  <Badge variant="destructive">Applications Closed</Badge>
                </div>
              ) : jobData.hasApplied ? (
                <div className="text-center">
                  <Badge className="bg-green-100 text-green-700 border-green-200">Already Applied</Badge>
                  <p className="text-xs text-muted-foreground mt-2">You applied to this job</p>
                </div>
              ) : (
                <>
                  <Button
                    onClick={() => isAuthenticated ? setApplyOpen(true) : setLocation(BASE + "/login")}
                    className="w-full"
                    size="lg"
                  >
                    Apply Now
                  </Button>
                  {!isAuthenticated && <p className="text-xs text-center text-muted-foreground mt-2">Sign in to apply</p>}
                </>
              )}
            </div>

            <div className="bg-white rounded-2xl border p-5 space-y-3">
              <h3 className="font-semibold text-sm">Job Overview</h3>
              {[
                { label: "Category", value: jobData.category },
                { label: "Type", value: jobData.employmentType?.replace("-", " ") },
                { label: "Location", value: jobData.location },
                { label: "Salary", value: jobData.salary },
                { label: "Deadline", value: jobData.deadline },
                { label: "Applicants", value: String(jobData.applicantsCount ?? 0) },
              ].filter(r => r.value).map(row => (
                <div key={row.label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{row.label}</span>
                  <span className="font-medium capitalize">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Dialog */}
      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for {jobData.title}</DialogTitle>
            <DialogDescription>at {jobData.companyName}</DialogDescription>
          </DialogHeader>
          {applySuccess ? (
            <div className="text-center py-6">
              <div className="text-4xl mb-3">🎉</div>
              <p className="font-semibold text-green-600">Application submitted!</p>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <Label htmlFor="coverLetter">Cover Letter (optional)</Label>
                <Textarea id="coverLetter" value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Tell the employer why you're a great fit..." rows={5} className="mt-1" />
              </div>
              {applyError && <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{applyError}</p>}
              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setApplyOpen(false)} className="flex-1">Cancel</Button>
                <Button type="submit" disabled={applyMutation.isPending} className="flex-1">
                  {applyMutation.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Submitting...</> : "Submit Application"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
