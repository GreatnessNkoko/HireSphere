import { useState } from "react";
import { Loader2, Building2, Pencil, X, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import DashboardLayout from "@/components/DashboardLayout";
import { useGetMyCompany } from "@workspace/api-client-react";
import { useCreateCompany, useUpdateMyCompany } from "@/lib/api";

export default function CompanyProfile() {
  const { data: company, isLoading, refetch } = useGetMyCompany();
  const createCompany = useCreateCompany();
  const updateCompany = useUpdateMyCompany();
  const [editing, setEditing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<any>({});
  const [error, setError] = useState("");

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f: any) => ({ ...f, [k]: e.target.value }));

  const c = company as any;

  const startEdit = () => {
    setForm({
      companyName: c?.companyName ?? "",
      description: c?.description ?? "",
      logo: c?.logo ?? "",
      website: c?.website ?? "",
      industry: c?.industry ?? "",
      location: c?.location ?? "",
    });
    setEditing(true);
  };

  const handleSave = async () => {
    setError("");
    try {
      if (creating) {
        await createCompany.mutateAsync({ data: form });
        setCreating(false);
      } else {
        await updateCompany.mutateAsync({ data: form });
        setEditing(false);
      }
      refetch();
    } catch (err: any) {
      setError(err?.data?.error ?? err?.message ?? "Failed to save");
    }
  };

  if (isLoading) return <DashboardLayout><div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></DashboardLayout>;

  const showForm = editing || creating;
  const data = showForm ? form : c;

  const FIELDS = [
    { key: "companyName", label: "Company Name *", placeholder: "Acme Corp" },
    { key: "industry", label: "Industry", placeholder: "Technology" },
    { key: "location", label: "Location", placeholder: "Douala, Cameroon" },
    { key: "website", label: "Website", placeholder: "https://acme.com" },
    { key: "logo", label: "Logo URL", placeholder: "https://..." },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Company Profile</h1>
          {!showForm && c && (
            <Button onClick={startEdit} variant="outline" size="sm"><Pencil className="h-4 w-4 mr-2" />Edit</Button>
          )}
        </div>

        {!c && !creating ? (
          <div className="bg-white rounded-xl border p-12 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">You haven't set up a company profile yet</p>
            <Button onClick={() => { setForm({}); setCreating(true); }}>
              <Plus className="h-4 w-4 mr-2" />Create Company Profile
            </Button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border p-5 space-y-4">
            {!showForm && (
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-xl bg-primary/8 border flex items-center justify-center overflow-hidden">
                  {data?.logo ? <img src={data.logo} alt="" className="h-full w-full object-cover" /> : <Building2 className="h-8 w-8 text-primary/60" />}
                </div>
                <div>
                  <h2 className="text-xl font-bold">{data?.companyName}</h2>
                  {data?.industry && <p className="text-muted-foreground text-sm">{data.industry}</p>}
                </div>
              </div>
            )}
            {FIELDS.map(f => (
              <div key={f.key}>
                <Label>{f.label}</Label>
                {showForm
                  ? <Input value={data?.[f.key] ?? ""} onChange={set(f.key)} placeholder={f.placeholder} className="mt-1" />
                  : <p className="text-sm mt-1">{data?.[f.key] || <span className="text-muted-foreground italic">Not set</span>}</p>}
              </div>
            ))}
            <div>
              <Label>Description</Label>
              {showForm
                ? <Textarea value={data?.description ?? ""} onChange={set("description")} rows={4} className="mt-1" placeholder="Describe your company..." />
                : <p className="text-sm mt-1 whitespace-pre-wrap">{data?.description || <span className="text-muted-foreground italic">No description</span>}</p>}
            </div>

            {showForm && (
              <>
                {error && <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => { setEditing(false); setCreating(false); }}><X className="h-4 w-4 mr-1" />Cancel</Button>
                  <Button onClick={handleSave} disabled={createCompany.isPending || updateCompany.isPending}>
                    {(createCompany.isPending || updateCompany.isPending) ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Check className="h-4 w-4 mr-1" />}
                    Save
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
