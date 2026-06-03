import { Link } from "wouter";
import { Users, Target, Heart, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import logoPath from "@assets/ChatGPT_Image_Jun_1,_2026,_08_13_01_PM_1780522820528.png";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E3A5F] py-16 text-white text-center">
        <img src={logoPath} alt="HireSphere" className="h-16 w-auto mx-auto mb-4" />
        <h1 className="text-4xl font-bold mb-3">About HireSphere</h1>
        <p className="text-blue-200 text-lg max-w-2xl mx-auto">Connecting talent with opportunity across Cameroon and beyond</p>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto">
            HireSphere was built to bridge the gap between talented professionals and great employers. We believe everyone deserves access to meaningful work opportunities, and we're building the platform to make that happen.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: Users, title: "Community First", desc: "We serve job seekers and employers equally, creating a fair and transparent hiring ecosystem." },
            { icon: Target, title: "Precision Matching", desc: "Our smart algorithms connect the right candidates with the right opportunities." },
            { icon: Heart, title: "Human Centered", desc: "Every feature is designed with real people in mind — making job search less stressful." },
            { icon: Globe, title: "Local Roots", desc: "Built in Cameroon, designed for Africa's growing professional workforce." },
          ].map(item => (
            <div key={item.title} className="text-center">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <item.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-primary rounded-2xl p-8 text-white text-center">
          <h2 className="text-2xl font-bold mb-3">Ready to Join HireSphere?</h2>
          <p className="text-blue-100 mb-6">Whether you're looking for your next opportunity or your next great hire — we've got you covered.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href={BASE + "/register"}><Button className="bg-white text-primary hover:bg-white/90">Get Started Free</Button></Link>
            <Link href={BASE + "/jobs"}><Button variant="outline" className="border-white/40 text-white hover:bg-white/10">Browse Jobs</Button></Link>
          </div>
        </div>
      </div>

      <footer className="bg-[#0F172A] text-white/60 py-8 text-center text-sm">
        © {new Date().getFullYear()} HireSphere · nkokojoel2@gmail.com · +237 654 801 108 · Cameroon
      </footer>
    </div>
  );
}
