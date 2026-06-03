import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, MapPin, Briefcase, TrendingUp, Users, Building2, Star, ArrowRight, CheckCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { useGetFeaturedJobs, useGetJobCategories } from "@workspace/api-client-react";
import logoPath from "@assets/ChatGPT_Image_Jun_1,_2026,_08_13_01_PM_1780522820528.png";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const stats = [
  { label: "Jobs Posted", value: "10K+", icon: Briefcase },
  { label: "Companies", value: "2K+", icon: Building2 },
  { label: "Job Seekers", value: "50K+", icon: Users },
  { label: "Placements", value: "8K+", icon: TrendingUp },
];

const features = [
  { title: "Smart Job Matching", desc: "Our AI matches your profile to the right opportunities automatically.", icon: Star },
  { title: "Real-time Notifications", desc: "Get instant alerts when your application status changes.", icon: CheckCircle },
  { title: "Easy Applications", desc: "Apply to jobs in seconds with your saved profile and resume.", icon: ArrowRight },
];

export default function Landing() {
  const [searchQ, setSearchQ] = useState("");
  const [searchLoc, setSearchLoc] = useState("");
  const { data: featuredJobs } = useGetFeaturedJobs();
  const { data: categories } = useGetJobCategories();

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQ) params.set("q", searchQ);
    if (searchLoc) params.set("location", searchLoc);
    window.location.href = `${BASE}/jobs?${params.toString()}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-[#0F172A] via-[#1E3A5F] to-[#2563EB] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "40px 40px" }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 relative">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-3xl mx-auto">
            <Badge className="bg-white/15 text-white border-white/20 mb-6 text-sm font-medium py-1 px-3">#1 Job Portal in Cameroon 🇨🇲</Badge>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              Find Your Dream Job on <span className="text-[#14B8A6]">HireSphere</span>
            </h1>
            <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
              Connect with top employers, discover great opportunities, and launch your career to the next level.
            </p>

            {/* Search bar */}
            <div className="bg-white rounded-2xl shadow-2xl p-3 flex flex-col md:flex-row gap-3 max-w-2xl mx-auto">
              <div className="flex-1 flex items-center gap-2 px-3">
                <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <Input
                  placeholder="Job title or keyword..."
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSearch()}
                  className="border-0 shadow-none text-foreground focus-visible:ring-0 p-0 h-10"
                />
              </div>
              <div className="hidden md:block w-px bg-border" />
              <div className="flex-1 flex items-center gap-2 px-3">
                <MapPin className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <Input
                  placeholder="Location..."
                  value={searchLoc}
                  onChange={e => setSearchLoc(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSearch()}
                  className="border-0 shadow-none text-foreground focus-visible:ring-0 p-0 h-10"
                />
              </div>
              <Button onClick={handleSearch} className="bg-primary hover:bg-primary/90 px-6 h-12 rounded-xl text-base font-semibold">
                Search Jobs
              </Button>
            </div>

            <p className="mt-4 text-sm text-blue-200">
              Popular:{" "}
              <Link href={`${BASE}/jobs?q=developer`} className="underline underline-offset-2 hover:text-white">Developer</Link>,{" "}
              <Link href={`${BASE}/jobs?q=manager`} className="underline underline-offset-2 hover:text-white">Manager</Link>,{" "}
              <Link href={`${BASE}/jobs?q=designer`} className="underline underline-offset-2 hover:text-white">Designer</Link>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="text-center">
                <div className="text-3xl md:text-4xl font-extrabold text-primary">{s.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-center mb-8">Browse by Category</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {categories.slice(0, 12).map((cat: any) => (
              <Link key={cat.category} href={`${BASE}/jobs?category=${encodeURIComponent(cat.category)}`}>
                <Badge variant="secondary" className="px-4 py-2 text-sm hover:bg-primary hover:text-white transition-colors cursor-pointer">
                  {cat.category} <span className="ml-1 opacity-60">({cat.count})</span>
                </Badge>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Jobs */}
      <section className="bg-muted/40 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Featured Jobs</h2>
            <Link href={BASE + "/jobs"}>
              <Button variant="outline">View all jobs <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(featuredJobs ?? []).map((job: any, i: number) => (
              <motion.div key={job.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link href={`${BASE}/jobs/${job.id}`}>
                  <div className="bg-white rounded-xl p-4 border hover:border-primary hover:shadow-md transition-all cursor-pointer group">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {job.companyLogo
                          ? <img src={job.companyLogo} alt={job.companyName ?? ""} className="h-full w-full object-cover" />
                          : <Building2 className="h-5 w-5 text-primary" />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{job.title}</h3>
                        <p className="text-xs text-muted-foreground truncate">{job.companyName}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary" className="text-xs">{job.location}</Badge>
                      <Badge variant="outline" className="text-xs capitalize">{job.employmentType?.replace("-", " ")}</Badge>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-center mb-12">Why Choose HireSphere?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="text-center p-6">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Hired?</h2>
          <p className="text-blue-100 mb-8 text-lg">Join thousands of professionals who found their dream job on HireSphere.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href={BASE + "/register"}><Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold">Create Free Account</Button></Link>
            <Link href={BASE + "/jobs"}><Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10">Browse Jobs</Button></Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-white/70 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <img src={logoPath} alt="HireSphere" className="h-8 w-auto mb-3" />
              <p className="text-sm">The leading job portal connecting talent with opportunity across Cameroon and beyond.</p>
            </div>
            <div>
              <h4 className="text-white text-sm font-semibold mb-3">For Job Seekers</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href={BASE + "/jobs"} className="hover:text-white">Browse Jobs</Link></li>
                <li><Link href={BASE + "/register"} className="hover:text-white">Create Account</Link></li>
                <li><Link href={BASE + "/companies"} className="hover:text-white">Companies</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-sm font-semibold mb-3">For Employers</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href={BASE + "/register"} className="hover:text-white">Post a Job</Link></li>
                <li><Link href={BASE + "/register"} className="hover:text-white">Register as Recruiter</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-sm font-semibold mb-3">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>nkokojoel2@gmail.com</li>
                <li>+237 654 801 108</li>
                <li>Cameroon</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 text-sm text-center">
            © {new Date().getFullYear()} HireSphere. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
