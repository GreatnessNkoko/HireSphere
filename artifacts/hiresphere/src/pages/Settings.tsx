import { useState } from "react";
import { Loader2, Check, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";

export default function Settings() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(""); setError("");
    if (newPassword !== confirmPassword) { setError("Passwords do not match"); return; }
    if (newPassword.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      const token = localStorage.getItem("hiresphere_token");
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Failed to update password"); return; }
      setMessage("Password updated successfully!");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch { setError("Network error"); }
    finally { setLoading(false); }
  };

  return (
    <DashboardLayout>
      <div className="max-w-lg space-y-6">
        <h1 className="text-2xl font-bold">Settings</h1>

        <div className="bg-white rounded-xl border p-5 space-y-4">
          <h2 className="font-semibold">Account Info</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Name</Label>
              <p className="text-sm mt-1">{user?.name}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Email</Label>
              <p className="text-sm mt-1">{user?.email}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Role</Label>
              <p className="text-sm mt-1 capitalize">{user?.role}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Status</Label>
              <p className="text-sm mt-1 capitalize">{user?.status}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold mb-4">Change Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-3">
            {[
              { id: "newPassword", label: "New Password", value: newPassword, set: setNewPassword },
              { id: "confirmPassword", label: "Confirm Password", value: confirmPassword, set: setConfirmPassword },
            ].map(f => (
              <div key={f.id}>
                <Label htmlFor={f.id}>{f.label}</Label>
                <div className="relative mt-1">
                  <Input id={f.id} type={showPass ? "text" : "password"} value={f.value} onChange={e => f.set(e.target.value)} required className="pr-10" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            ))}
            {error && <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}
            {message && <p className="text-sm text-green-600 bg-green-50 rounded-lg px-3 py-2 flex items-center gap-1.5"><Check className="h-4 w-4" />{message}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</> : "Update Password"}
            </Button>
          </form>
        </div>

        <div className="bg-white rounded-xl border p-5">
          <h2 className="font-semibold mb-2">Contact & Support</h2>
          <p className="text-sm text-muted-foreground">For assistance, contact us at:</p>
          <p className="text-sm mt-1">📧 nkokojoel2@gmail.com</p>
          <p className="text-sm">📞 +237 654 801 108</p>
          <p className="text-sm">📍 Cameroon</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
