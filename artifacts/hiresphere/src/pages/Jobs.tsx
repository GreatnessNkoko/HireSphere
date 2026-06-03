import { useState } from "react";
import { Link, useSearch } from "wouter";
import { Search, MapPin, Filter, Building2, Clock, Bookmark, BookmarkCheck, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import { useListJobs } from "@workspace/api-client-react";
import { useSaveJob, useUnsaveJob } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const EMPLOYMENT_TYPES = ["full-time", "part-time", "contract", "internship", "remote"];
const CATEGORIES = ["Technology", "Finance", "Healthcare", "Education", "Marketing", "Engineering", "Sales", "Design", "Operations"];

export default function Jobs() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [q, setQ] = useState(params.get("q") ?? "");
  const [location, setLocation] = useState(params.get("location") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [employmentType, setEmploymentType] = useState(params.get("employmentType") ?? "");
  const [page, setPage] = useState(1);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const { isJobSeeker } = useAuth();

  const { data, isLoading } = useListJobs({
    q: q || undefined,
    location: location || undefined,
    category: category || undefined,
    employmentType: employmentType as any || undefined,
    page: String(page),
  });

  const saveJob = useSaveJob();
  const unsaveJob = useUnsaveJob();

  const handleSave = async (e: React.MouseEvent, jobId: number) => {
    e.preventDefault();
    if (savedIds.has(jobId)) {
      await unsaveJob.mutateAsync({ jobId: String(jobId) });
      setSavedIds(s => { const n = new Set(s); n.delete(jobId); return n; });
    } else {
      await saveJob.mutateAsync({ jobId: String(jobId) });
      setSavedIds(s => new Set(s).add(jobId));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* Search header */}
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E3A5F] py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl font-bold text-white mb-6 text-center">Find Your Next Opportunity</h1>
          <div className="bg-white rounded-xl p-2 flex flex-col md:flex-row gap-2 shadow-xl">
            <div className="flex-1 flex items-center gap-2 px-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Job title or keyword..." className="border-0 shadow-none focus-visible:ring-0 h-9 p-0" />
            </div>
            <div className="hidden md:block w-px bg-border" />
            <div className="flex-1 flex items-center gap-2 px-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <Input value={location} onChange={e => { setLocation(e.target.value); setPage(1); }} placeholder="Location..." className="border-0 shadow-none focus-visible:ring-0 h-9 p-0" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Filters */}
          <div className="md:w-56 flex-shrink-0">
            <div className="bg-white rounded-xl border p-4 sticky top-20">
              <div className="flex items-center gap-2 mb-4 font-semibold text-sm">
                <Filter className="h-4 w-4" /> Filters
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Category</label>
                  <Select value={category || "all"} onValueChange={v => { setCategory(v === "all" ? "" : v); setPage(1); }}>
                    <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue placeholder="All categories" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All categories</SelectItem>
                      {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</label>
                  <Select value={employmentType || "all"} onValueChange={v => { setEmploymentType(v === "all" ? "" : v); setPage(1); }}>
                    <SelectTrigger className="mt-1 h-9 text-sm"><SelectValue placeholder="All types" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All types</SelectItem>
                      {EMPLOYMENT_TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={() => { setQ(""); setLocation(""); setCategory(""); setEmploymentType(""); setPage(1); }}>
                  Clear filters
                </Button>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {isLoading ? "Loading..." : `${(data as any)?.total ?? 0} jobs found`}
              </p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-3">
                {((data as any)?.jobs ?? []).length === 0 ? (
                  <div className="text-center py-20">
                    <p className="text-muted-foreground text-lg">No jobs found</p>
                    <p className="text-sm text-muted-foreground mt-1">Try different search terms or filters</p>
                  </div>
                ) : (
                  ((data as any)?.jobs ?? []).map((job: any) => (
                    <Link key={job.id} href={`${BASE}/jobs/${job.id}`}>
                      <div className="bg-white rounded-xl border p-4 hover:border-primary hover:shadow-md transition-all cursor-pointer group">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="h-11 w-11 rounded-lg bg-primary/8 border flex items-center justify-center flex-shrink-0 overflow-hidden">
                              {job.companyLogo
                                ? <img src={job.companyLogo} alt="" className="h-full w-full object-cover" />
                                : <Building2 className="h-5 w-5 text-primary/60" />}
                            </div>
                            <div>
                              <h3 className="font-semibold group-hover:text-primary transition-colors">{job.title}</h3>
                              <p className="text-sm text-muted-foreground">{job.companyName}</p>
                              <div className="flex flex-wrap gap-2 mt-2">
                                <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{job.location}</span>
                                <Badge variant="secondary" className="text-xs capitalize">{job.employmentType?.replace("-", " ")}</Badge>
                                {job.category && <Badge variant="outline" className="text-xs">{job.category}</Badge>}
                                {job.salary && <span className="text-xs text-accent font-medium">{job.salary}</span>}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {isJobSeeker && (
                              <button
                                onClick={e => handleSave(e, job.id)}
                                className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-primary"
                              >
                                {savedIds.has(job.id) ? <BookmarkCheck className="h-4 w-4 text-primary" /> : <Bookmark className="h-4 w-4" />}
                              </button>
                            )}
                            <span className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap">
                              <Clock className="h-3 w-3" />
                              {new Date(job.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}

            {/* Pagination */}
            {data && (data as any).totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground">Page {page} of {(data as any).totalPages}</span>
                <Button variant="outline" size="sm" disabled={page >= (data as any).totalPages} onClick={() => setPage(p => p + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
