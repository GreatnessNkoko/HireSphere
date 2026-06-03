import { useState } from "react";
import { useSearch } from "wouter";
import { Loader2, Search, Shield, ShieldOff, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DashboardLayout from "@/components/DashboardLayout";
import { useAdminListUsers } from "@workspace/api-client-react";
import { useAdminUpdateUserStatus, useAdminDeleteUser } from "@/lib/api";

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-red-50 text-red-700 border-red-200",
  recruiter: "bg-purple-50 text-purple-700 border-purple-200",
  jobseeker: "bg-blue-50 text-blue-700 border-blue-200",
};

export default function AdminUsers() {
  const search = useSearch();
  const sp = new URLSearchParams(search);
  const [q, setQ] = useState("");
  const [role, setRole] = useState(sp.get("role") ?? "");
  const [status, setStatus] = useState(sp.get("status") ?? "");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useAdminListUsers({
    q: q || undefined,
    role: role as any || undefined,
    status: status as any || undefined,
    page: String(page),
  });
  const d = data as any;

  const updateStatus = useAdminUpdateUserStatus();
  const deleteUser = useAdminDeleteUser();

  const handleToggle = async (userId: number, currentStatus: string) => {
    await updateStatus.mutateAsync({ id: String(userId), data: { status: currentStatus === "active" ? "suspended" : "active" } });
    refetch();
  };

  const handleDelete = async (userId: number) => {
    if (!confirm("Permanently delete this user?")) return;
    await deleteUser.mutateAsync({ id: String(userId) });
    refetch();
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl space-y-4">
        <h1 className="text-2xl font-bold">User Management</h1>

        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-48 flex items-center gap-2 bg-white border rounded-lg px-3 h-9">
            <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <Input value={q} onChange={e => { setQ(e.target.value); setPage(1); }} placeholder="Search users..." className="border-0 shadow-none h-full p-0 focus-visible:ring-0 text-sm" />
          </div>
          <Select value={role || "all"} onValueChange={v => { setRole(v === "all" ? "" : v); setPage(1); }}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="All roles" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="jobseeker">Job Seekers</SelectItem>
              <SelectItem value="recruiter">Recruiters</SelectItem>
              <SelectItem value="admin">Admins</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status || "all"} onValueChange={v => { setStatus(v === "all" ? "" : v); setPage(1); }}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="All statuses" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            <div className="bg-white rounded-xl border divide-y">
              {(d?.users ?? []).length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">No users found</div>
              ) : (
                (d?.users ?? []).map((user: any) => (
                  <div key={user.id} className="flex items-center justify-between p-4 gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold flex-shrink-0 overflow-hidden">
                        {user.profilePicture ? <img src={user.profilePicture} alt="" className="h-full w-full object-cover" /> : user.name?.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm">{user.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge className={`text-xs border capitalize ${ROLE_COLORS[user.role] ?? ""}`}>{user.role}</Badge>
                      <Badge variant={user.status === "active" ? "default" : "destructive"} className="text-xs capitalize">{user.status}</Badge>
                      <button
                        onClick={() => handleToggle(user.id, user.status)}
                        className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground"
                        title={user.status === "active" ? "Suspend user" : "Activate user"}
                      >
                        {user.status === "active" ? <ShieldOff className="h-4 w-4 text-orange-500" /> : <Shield className="h-4 w-4 text-green-600" />}
                      </button>
                      {user.role !== "admin" && (
                        <button onClick={() => handleDelete(user.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive/60 hover:text-destructive transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
            {d && d.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{d.total} users</p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft className="h-4 w-4" /></Button>
                  <span className="text-sm text-muted-foreground">{page} / {d.totalPages}</span>
                  <Button variant="outline" size="sm" disabled={page >= d.totalPages} onClick={() => setPage(p => p + 1)}><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
