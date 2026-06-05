import { useState } from "react";
import { Plus, Trash2, Loader2, Pencil, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/DashboardLayout";
import { useGetProfile } from "@workspace/api-client-react";
import { useUpdateUserProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export default function Profile() {
  const { updateUser } = useAuth();
  const { data: profile, isLoading, refetch } = useGetProfile();
  const updateProfile = useUpdateUserProfile();
  const [editing, setEditing] = useState(false);
  const [skillInput, setSkillInput] = useState("");
  const [form, setForm] = useState<any>(null);
  const [saved, setSaved] = useState(false);

  if (isLoading) return <DashboardLayout><div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></DashboardLayout>;

  const p = profile as any;

  const startEdit = () => {
    setForm({
      name: p?.name ?? "",
      phone: p?.phone ?? "",
      location: p?.location ?? "",
      bio: p?.bio ?? "",
      resumeUrl: p?.resumeUrl ?? "",
      skills: [...(p?.skills ?? [])],
      education: (p?.education ?? []).map((e: any) => ({ ...e })),
      experience: (p?.experience ?? []).map((e: any) => ({ ...e })),
    });
    setEditing(true);
  };

  const addSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm((f: any) => ({ ...f, skills: [...f.skills, skillInput.trim()] }));
      setSkillInput("");
    }
  };

  const removeSkill = (s: string) => setForm((f: any) => ({ ...f, skills: f.skills.filter((x: string) => x !== s) }));

  const handleSave = async () => {
    try {
      const updated = await updateProfile.mutateAsync({ data: form });
      updateUser(updated as any);
      refetch();
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  const data = editing ? form : p;

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">My Profile</h1>
          {!editing ? (
            <Button onClick={startEdit} variant="outline" size="sm"><Pencil className="h-4 w-4 mr-2" />Edit Profile</Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}><X className="h-4 w-4 mr-1" />Cancel</Button>
              <Button size="sm" onClick={handleSave} disabled={updateProfile.isPending}>
                {updateProfile.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-1" />}
                {saved ? "Saved!" : "Save Changes"}
              </Button>
            </div>
          )}
        </div>

        {/* Basic Info */}
        <div className="bg-white rounded-xl border p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold overflow-hidden">
              {p?.profilePicture ? <img src={p.profilePicture} alt="" className="h-full w-full object-cover" /> : p?.name?.charAt(0)}
            </div>
            <div>
              <p className="font-semibold text-lg">{p?.name}</p>
              <p className="text-sm text-muted-foreground">{p?.email}</p>
              <Badge variant="secondary" className="mt-1 capitalize">{p?.role}</Badge>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Full Name", key: "name", type: "text" },
              { label: "Phone", key: "phone", type: "tel" },
              { label: "Location", key: "location", type: "text" },
            ].map(f => (
              <div key={f.key} className={f.key === "location" ? "col-span-2" : ""}>
                <Label className="text-xs text-muted-foreground">{f.label}</Label>
                {editing ? (
                  <Input type={f.type} value={data?.[f.key] ?? ""} onChange={e => setForm((x: any) => ({ ...x, [f.key]: e.target.value }))} className="mt-1" />
                ) : (
                  <p className="text-sm mt-1">{data?.[f.key] || <span className="text-muted-foreground italic">Not set</span>}</p>
                )}
              </div>
            ))}
            <div className="col-span-2">
              <Label className="text-xs text-muted-foreground">Bio</Label>
              {editing ? (
                <Textarea value={data?.bio ?? ""} onChange={e => setForm((x: any) => ({ ...x, bio: e.target.value }))} rows={3} className="mt-1" placeholder="Tell employers about yourself..." />
              ) : (
                <p className="text-sm mt-1">{data?.bio || <span className="text-muted-foreground italic">No bio added</span>}</p>
              )}
            </div>
            <div className="col-span-2">
              <Label className="text-xs text-muted-foreground">Resume URL</Label>
              {editing ? (
                <Input
                  type="url"
                  value={data?.resumeUrl ?? ""}
                  onChange={e => setForm((x: any) => ({ ...x, resumeUrl: e.target.value }))}
                  className="mt-1"
                  placeholder="https://drive.google.com/your-resume.pdf"
                />
              ) : (
                <div className="mt-1">
                  {data?.resumeUrl
                    ? <a href={data.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1">📄 View Resume</a>
                    : <span className="text-sm text-muted-foreground italic">No resume uploaded</span>}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold mb-3">Skills</h2>
          <div className="flex flex-wrap gap-2 mb-3">
            {(data?.skills ?? []).map((s: string) => (
              <Badge key={s} variant="secondary" className="gap-1">
                {s}
                {editing && <button onClick={() => removeSkill(s)} className="hover:text-destructive"><X className="h-3 w-3" /></button>}
              </Badge>
            ))}
            {(data?.skills ?? []).length === 0 && !editing && <p className="text-sm text-muted-foreground italic">No skills added</p>}
          </div>
          {editing && (
            <div className="flex gap-2">
              <Input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill())} placeholder="Add a skill..." className="h-8 text-sm" />
              <Button size="sm" variant="outline" onClick={addSkill}><Plus className="h-4 w-4" /></Button>
            </div>
          )}
        </div>

        {/* Education */}
        <div className="bg-white rounded-xl border p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Education</h2>
            {editing && (
              <Button size="sm" variant="outline" onClick={() => setForm((f: any) => ({
                ...f, education: [...f.education, { institution: "", degree: "", fieldOfStudy: "", startYear: new Date().getFullYear(), endYear: null, current: false }]
              }))}><Plus className="h-4 w-4 mr-1" />Add</Button>
            )}
          </div>
          <div className="space-y-4">
            {(data?.education ?? []).map((edu: any, i: number) => (
              <div key={i} className={editing ? "border rounded-lg p-3 space-y-2" : "border-b pb-3 last:border-0 last:pb-0"}>
                {editing ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Education #{i + 1}</span>
                      <button onClick={() => setForm((f: any) => ({ ...f, education: f.education.filter((_: any, j: number) => j !== i) }))}><Trash2 className="h-4 w-4 text-destructive" /></button>
                    </div>
                    {[["institution","Institution"], ["degree","Degree"], ["fieldOfStudy","Field of Study"]].map(([k,l]) => (
                      <div key={k}>
                        <Label className="text-xs">{l}</Label>
                        <Input value={edu[k] ?? ""} onChange={e => setForm((f: any) => ({ ...f, education: f.education.map((x: any, j: number) => j === i ? { ...x, [k]: e.target.value } : x) }))} className="mt-0.5 h-8 text-sm" />
                      </div>
                    ))}
                    <div className="grid grid-cols-2 gap-2">
                      <div><Label className="text-xs">Start Year</Label><Input type="number" value={edu.startYear ?? ""} onChange={e => setForm((f: any) => ({ ...f, education: f.education.map((x: any, j: number) => j === i ? { ...x, startYear: +e.target.value } : x) }))} className="mt-0.5 h-8 text-sm" /></div>
                      <div><Label className="text-xs">End Year</Label><Input type="number" value={edu.endYear ?? ""} onChange={e => setForm((f: any) => ({ ...f, education: f.education.map((x: any, j: number) => j === i ? { ...x, endYear: e.target.value ? +e.target.value : null } : x) }))} className="mt-0.5 h-8 text-sm" /></div>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium">{edu.degree} in {edu.fieldOfStudy}</p>
                    <p className="text-xs text-muted-foreground">{edu.institution} · {edu.startYear} – {edu.endYear ?? "Present"}</p>
                  </>
                )}
              </div>
            ))}
            {(data?.education ?? []).length === 0 && !editing && <p className="text-sm text-muted-foreground italic">No education added</p>}
          </div>
        </div>

        {/* Experience */}
        <div className="bg-white rounded-xl border p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Work Experience</h2>
            {editing && (
              <Button size="sm" variant="outline" onClick={() => setForm((f: any) => ({
                ...f, experience: [...f.experience, { company: "", title: "", location: "", startDate: "", endDate: "", current: false, description: "" }]
              }))}><Plus className="h-4 w-4 mr-1" />Add</Button>
            )}
          </div>
          <div className="space-y-4">
            {(data?.experience ?? []).map((exp: any, i: number) => (
              <div key={i} className={editing ? "border rounded-lg p-3 space-y-2" : "border-b pb-3 last:border-0 last:pb-0"}>
                {editing ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Experience #{i + 1}</span>
                      <button onClick={() => setForm((f: any) => ({ ...f, experience: f.experience.filter((_: any, j: number) => j !== i) }))}><Trash2 className="h-4 w-4 text-destructive" /></button>
                    </div>
                    {[["title","Job Title"], ["company","Company"], ["location","Location"]].map(([k,l]) => (
                      <div key={k}><Label className="text-xs">{l}</Label><Input value={exp[k] ?? ""} onChange={e => setForm((f: any) => ({ ...f, experience: f.experience.map((x: any, j: number) => j === i ? { ...x, [k]: e.target.value } : x) }))} className="mt-0.5 h-8 text-sm" /></div>
                    ))}
                    <div className="grid grid-cols-2 gap-2">
                      <div><Label className="text-xs">Start Date</Label><Input type="month" value={exp.startDate ?? ""} onChange={e => setForm((f: any) => ({ ...f, experience: f.experience.map((x: any, j: number) => j === i ? { ...x, startDate: e.target.value } : x) }))} className="mt-0.5 h-8 text-sm" /></div>
                      <div><Label className="text-xs">End Date</Label><Input type="month" value={exp.endDate ?? ""} onChange={e => setForm((f: any) => ({ ...f, experience: f.experience.map((x: any, j: number) => j === i ? { ...x, endDate: e.target.value } : x) }))} className="mt-0.5 h-8 text-sm" /></div>
                    </div>
                    <div><Label className="text-xs">Description</Label><Textarea value={exp.description ?? ""} onChange={e => setForm((f: any) => ({ ...f, experience: f.experience.map((x: any, j: number) => j === i ? { ...x, description: e.target.value } : x) }))} rows={2} className="mt-0.5 text-sm" /></div>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium">{exp.title} at {exp.company}</p>
                    <p className="text-xs text-muted-foreground">{exp.location} · {exp.startDate} – {exp.endDate ?? "Present"}</p>
                    {exp.description && <p className="text-xs text-muted-foreground mt-1">{exp.description}</p>}
                  </>
                )}
              </div>
            ))}
            {(data?.experience ?? []).length === 0 && !editing && <p className="text-sm text-muted-foreground italic">No experience added</p>}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
