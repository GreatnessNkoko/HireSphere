import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Search, MapPin, Briefcase, TrendingUp, Users, Building2, Star, ArrowRight,
  CheckCircle, UserPlus, FileSearch, Trophy, Quote,
} from "lucide-react";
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

const howItWorksSteps = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create Your Profile",
    desc: "Sign up for free and build a professional profile. Add your skills, education, experience, and upload your resume to stand out to recruiters.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    step: "02",
    icon: FileSearch,
    title: "Browse & Apply",
    desc: "Search thousands of job listings across all industries and locations. Filter by category, employment type, or salary range. Apply in seconds.",
    color: "bg-teal-50 text-teal-600",
  },
  {
    step: "03",
    icon: Trophy,
    title: "Get Hired",
    desc: "Track your applications in real time. Receive instant notifications when recruiters update your status, and land your dream role.",
    color: "bg-green-50 text-green-600",
  },
];

const trustedCompanies = [
  { name: "MTN Cameroon", industry: "Telecommunications" },
  { name: "Orange Cameroon", industry: "Telecommunications" },
  { name: "Afriland First Bank", industry: "Finance" },
  { name: "Total Energies", industry: "Energy" },
  { name: "CamAir-Co", industry: "Aviation" },
  { name: "Dangote Cement", industry: "Manufacturing" },
  { name: "CAMPOST", industry: "Logistics" },
  { name: "ENEO Cameroon", industry: "Utilities" },
];

const testimonials = [
  {
    name: "Ngoumdjou Alice",
    role: "Software Engineer",
    company: "Placed at MTN Cameroon",
    text: "HireSphere made my job search incredibly simple. Within two weeks of creating my profile, I had three interview invitations. I accepted my dream role within a month!",
    rating: 5,
  },
  {
    name: "Mballa Jean-Pierre",
    role: "HR Manager",
    company: "Recruiter at Afriland First Bank",
    text: "As a recruiter, HireSphere transformed how we hire. The quality of applicants is excellent and the platform makes it easy to manage candidates through every stage.",
    rating: 5,
  },
  {
    name: "Fotso Brigitte",
    role: "Marketing Specialist",
    company: "Placed at Orange Cameroon",
    text: "I was sceptical at first, but HireSphere delivered. The real-time notifications kept me in the loop throughout the process. Highly recommended to every job seeker in Cameroon!",
    rating: 5,
  },
];

const features = [
  { title: "Smart Job Matching", desc: "Your profile is matched to the most relevant opportunities so you never miss the right job.", icon: Star },
  { title: "Real-time Notifications", desc: "Get instant alerts when your application status changes — never be left in the dark.", icon: CheckCircle },
  { title: "One-click Applications", desc: "Apply to jobs in seconds using your saved profile and resume. No repetitive forms.", icon: ArrowRight },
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

      {/* How It Works */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-14">
          <Badge variant="secondary" className="mb-3 text-sm">Simple Process</Badge>
          <h2 className="text-3xl font-bold mb-3">How HireSphere Works</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">From profile creation to job offer in three easy steps — we make hiring simple for both job seekers and recruiters.</p>
        </motion.div>
        <div className="grid md:grid-cols-3 gap-8 relative">
          <div className="hidden md:block absolute top-10 left-[30%] right-[30%] h-0.5 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          {howItWorksSteps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative z-10 bg-white rounded-2xl border p-7 text-center hover:shadow-md transition-shadow"
            >
              <div className={`h-14 w-14 rounded-2xl ${step.color} flex items-center justify-center mx-auto mb-4`}>
                <step.icon className="h-7 w-7" />
              </div>
              <div className="text-xs font-bold text-muted-foreground mb-2 tracking-widest">STEP {step.step}</div>
              <h3 className="font-bold text-lg mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link href={BASE + "/register"}>
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              Get Started for Free <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className="py-16 bg-muted/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
          </div>
        </section>
      )}

      {/* Featured Jobs */}
      <section className="py-16">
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
                        <p className="text-xs text-muted-foreground truncate">{job.companyName ?? "Company"}</p>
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
            {(featuredJobs ?? []).length === 0 && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No featured jobs yet. Check back soon!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trusted Companies */}
      <section className="py-16 bg-[#0F172A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-white/50 text-xs uppercase tracking-widest font-semibold mb-2">Trusted by Leading Organizations</p>
            <h2 className="text-2xl font-bold">Companies Hiring on HireSphere</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {trustedCompanies.map((company, i) => (
              <motion.div
                key={company.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="bg-white/8 border border-white/10 rounded-xl px-4 py-5 text-center hover:bg-white/12 transition-colors"
              >
                <div className="h-10 w-10 rounded-lg bg-white/10 flex items-center justify-center mx-auto mb-3">
                  <Building2 className="h-5 w-5 text-white/70" />
                </div>
                <p className="text-sm font-semibold text-white">{company.name}</p>
                <p className="text-xs text-white/50 mt-0.5">{company.industry}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link href={BASE + "/companies"}>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:text-white">
                View All Companies <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose HireSphere */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-center mb-12">Why Choose HireSphere?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="text-center p-6"
            >
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <Badge variant="secondary" className="mb-3 text-sm">Success Stories</Badge>
            <h2 className="text-3xl font-bold mb-3">What Our Users Say</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Thousands of professionals have found their dream jobs and hired great talent through HireSphere.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                className="bg-white rounded-2xl border p-6 relative hover:shadow-md transition-shadow"
              >
                <Quote className="h-8 w-8 text-primary/15 absolute top-5 right-5" />
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                    <p className="text-xs text-primary font-medium">{t.company}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Hired?</h2>
          <p className="text-blue-100 mb-8 text-lg">Join thousands of professionals who found their dream job on HireSphere.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href={BASE + "/register"}>
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold">Create Free Account</Button>
            </Link>
            <Link href={BASE + "/jobs"}>
              <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10">Browse Jobs</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F172A] text-white/70 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <img src={logoPath} alt="HireSphere" className="h-9 w-auto mb-3" />
              <p className="text-sm">The leading job portal connecting talent with opportunity across Cameroon and beyond.</p>
            </div>
            <div>
              <h4 className="text-white text-sm font-semibold mb-3">For Job Seekers</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href={BASE + "/jobs"} className="hover:text-white transition-colors">Browse Jobs</Link></li>
                <li><Link href={BASE + "/register"} className="hover:text-white transition-colors">Create Account</Link></li>
                <li><Link href={BASE + "/companies"} className="hover:text-white transition-colors">Companies</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-sm font-semibold mb-3">For Employers</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href={BASE + "/register"} className="hover:text-white transition-colors">Post a Job</Link></li>
                <li><Link href={BASE + "/register"} className="hover:text-white transition-colors">Register as Recruiter</Link></li>
                <li><Link href={BASE + "/about"} className="hover:text-white transition-colors">About HireSphere</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-sm font-semibold mb-3">Contact Us</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="mailto:nkokojoel2@gmail.com" className="hover:text-white transition-colors">nkokojoel2@gmail.com</a></li>
                <li>+237 654 801 108</li>
                <li>Cameroon 🇨🇲</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 text-sm text-center">
            © {new Date().getFullYear()} HireSphere. All rights reserved. Built with ❤️ in Cameroon.
          </div>
        </div>
      </footer>
    </div>
  );
}
