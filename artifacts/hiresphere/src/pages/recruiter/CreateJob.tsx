import { useState } from "react";
import { useLocation } from "wouter";
import { Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/DashboardLayout";
import { useCreateJob } from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const EMPLOYMENT_TYPES = ["full-time", "part-time", "contract", "internship", "remote"];
const CATEGORIES = ["Technology", "Finance", "Healthcare", "Education", "Marketing", "Engineering", "Sales", "Design", "Operations", "Other"];

export default function CreateJob() {
  const [, setLocation] = useLocation();
  const createJob = useCreateJob();
  const [form, setForm] = useState({
    title: "", description: "", salary: "", location: "", category: "",
    employmentType: "full-time", deadline: "", requirements: [] as string[],
  });
  const [reqInput, setReqInput] = useState("");
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const addReq = () => {
    if (reqInput.trim()) {
      setForm(f => ({ ...f, requirements: [...f.requirements, reqInput.trim()] }));
      setReqInput("");
    }
  };

  const removeReq = (i: number) => setForm(f => ({ ...f, requirements: f.requirements.filter((_, j) => j !== i) }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.title || !form.location) { setError("Title and location are required"); return; }
    try {
      await createJob.mutateAsync({ data: form });
      setLocation(BASE + "/recruiter/jobs");
    } catch (err: any) {
      setError(err?.data?.error ?? err?.message ?? "Failed to create job");
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">Post a New Job</h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-white rounded-xl border p-5 space-y-4">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Job Details</h2>
            <div>
              <Label htmlFor="title">Job Title *</Label>
              <Input id="title" value={form.title} onChange={set("title")} placeholder="e.g. Senior Frontend Developer" required className="mt-1" />
            </div>
            <div>
              <Label htmlFor="description">Job Description</Label>
              <Textarea id="description" value={form.description} onChange={set("description")} placeholder="Describe the role, responsibilities..." rows={5} className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Employment Type *</Label>
                <Select value={form.employmentType} onValueChange={v => setForm(f => ({ ...f, employmentType: v }))}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{EMPLOYMENT_TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="location">Location *</Label>
                <Input id="location" value={form.location} onChange={set("location")} placeholder="e.g. Douala, Cameroon" required className="mt-1" />
              </div>
              <div>
                <Label htmlFor="salary">Salary (optional)</Label>
                <Input id="salary" value={form.salary} onChange={set("salary")} placeholder="e.g. 500,000–800,000 XAF" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="deadline">Application Deadline</Label>
                <Input id="deadline" type="date" value={form.deadline} onChange={set("deadline")} className="mt-1" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border p-5 space-y-3">
            <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Requirements</h2>
            <div className="flex gap-2">
              <Input value={reqInput} onChange={e => setReqInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addReq())} placeholder="Add a requirement and press Enter..." />
              <Button type="button" variant="outline" onClick={addReq}><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {form.requirements.map((r, i) => (
                <Badge key={i} variant="secondary" className="gap-1.5">
                  {r}
                  <button type="button" onClick={() => removeReq(i)}><X className="h-3 w-3" /></button>
                </Badge>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => setLocation(BASE + "/recruiter/jobs")} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={createJob.isPending} className="flex-1">
              {createJob.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Posting...</> : "Post Job"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
