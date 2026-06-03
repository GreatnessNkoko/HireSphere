import { Link } from "wouter";
import { Building2, Globe, MapPin, Briefcase, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { useListCompanies } from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Companies() {
  const { data: companies, isLoading } = useListCompanies();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E3A5F] py-12 text-center text-white">
        <h1 className="text-3xl font-bold mb-2">Explore Companies</h1>
        <p className="text-blue-200">Discover great places to work</p>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(companies ?? []).map((company: any) => (
              <Link key={company.id} href={`${BASE}/companies/${company.id}`}>
                <div className="bg-white rounded-xl border p-5 hover:border-primary hover:shadow-md transition-all cursor-pointer group">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-12 w-12 rounded-lg bg-primary/8 border flex items-center justify-center overflow-hidden flex-shrink-0">
                      {company.logo
                        ? <img src={company.logo} alt="" className="h-full w-full object-cover" />
                        : <Building2 className="h-6 w-6 text-primary/60" />}
                    </div>
                    <div>
                      <h3 className="font-semibold group-hover:text-primary transition-colors">{company.companyName}</h3>
                      {company.industry && <p className="text-xs text-muted-foreground">{company.industry}</p>}
                    </div>
                  </div>
                  {company.description && <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{company.description}</p>}
                  <div className="flex flex-wrap gap-2">
                    {company.location && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{company.location}</span>
                    )}
                    {company.website && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground"><Globe className="h-3 w-3" />Website</span>
                    )}
                    <Badge variant="secondary" className="text-xs">
                      <Briefcase className="h-3 w-3 mr-1" />{company.jobsCount ?? 0} open jobs
                    </Badge>
                  </div>
                </div>
              </Link>
            ))}
            {(companies ?? []).length === 0 && (
              <div className="col-span-3 text-center py-20 text-muted-foreground">No companies yet.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
