import { Link, useParams } from "wouter";
import { Building2, Globe, MapPin, ArrowLeft, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import { useGetCompany } from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function CompanyDetail() {
  const { id } = useParams();
  const { data: company, isLoading } = useGetCompany(Number(id));

  if (isLoading) return <div className="min-h-screen bg-background"><Navbar /><div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></div>;
  if (!company) return <div className="min-h-screen bg-background"><Navbar /><div className="text-center py-20"><p>Company not found</p></div></div>;

  const c = company as any;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href={BASE + "/companies"}>
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Companies
          </button>
        </Link>
        <div className="bg-white rounded-2xl border p-6 mb-6">
          <div className="flex items-start gap-5">
            <div className="h-20 w-20 rounded-xl bg-primary/8 border flex items-center justify-center overflow-hidden flex-shrink-0">
              {c.logo ? <img src={c.logo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-10 w-10 text-primary/60" />}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{c.companyName}</h1>
              {c.industry && <p className="text-muted-foreground">{c.industry}</p>}
              <div className="flex flex-wrap gap-3 mt-2">
                {c.location && <span className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{c.location}</span>}
                {c.website && <a href={c.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline"><Globe className="h-4 w-4" />{c.website}</a>}
              </div>
            </div>
          </div>
          {c.description && <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{c.description}</p>}
        </div>

        <h2 className="text-xl font-bold mb-4">Open Jobs ({c.jobs?.length ?? 0})</h2>
        <div className="space-y-3">
          {(c.jobs ?? []).map((job: any) => (
            <Link key={job.id} href={`${BASE}/jobs/${job.id}`}>
              <div className="bg-white rounded-xl border p-4 hover:border-primary hover:shadow-sm transition-all cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{job.title}</h3>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">{job.location}</Badge>
                      <Badge variant="outline" className="text-xs capitalize">{job.employmentType?.replace("-", " ")}</Badge>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">View</Button>
                </div>
              </div>
            </Link>
          ))}
          {(c.jobs ?? []).length === 0 && (
            <p className="text-muted-foreground text-sm">No open positions at this time.</p>
          )}
        </div>
      </div>
    </div>
  );
}
