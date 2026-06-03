import { useMutation, type UseMutationOptions } from "@tanstack/react-query";

function getToken() {
  return localStorage.getItem("hiresphere_token");
}

async function apiFetch(path: string, init: RequestInit = {}) {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error((data as any).error ?? res.statusText), { data, status: res.status });
  return data;
}

// ─────────── Auth ───────────
export function useSaveJob() {
  return useMutation({ mutationFn: ({ jobId }: { jobId: string }) => apiFetch(`/users/saved-jobs/${jobId}`, { method: "POST" }) });
}
export function useUnsaveJob() {
  return useMutation({ mutationFn: ({ jobId }: { jobId: string }) => apiFetch(`/users/saved-jobs/${jobId}`, { method: "DELETE" }) });
}

// ─────────── Applications ───────────
export function useApplyToJob() {
  return useMutation({ mutationFn: ({ id, data }: { id: string; data: any }) => apiFetch(`/jobs/${id}/apply`, { method: "POST", body: JSON.stringify(data) }) });
}
export function useWithdrawApplication() {
  return useMutation({ mutationFn: ({ id }: { id: string }) => apiFetch(`/applications/${id}`, { method: "DELETE" }) });
}
export function useUpdateApplicationStatus() {
  return useMutation({ mutationFn: ({ id, data }: { id: string; data: any }) => apiFetch(`/applications/${id}/status`, { method: "PATCH", body: JSON.stringify(data) }) });
}

// ─────────── Jobs (Recruiter) ───────────
export function useCreateJob() {
  return useMutation({ mutationFn: ({ data }: { data: any }) => apiFetch("/jobs", { method: "POST", body: JSON.stringify(data) }) });
}
export function useUpdateJob() {
  return useMutation({ mutationFn: ({ id, data }: { id: string; data: any }) => apiFetch(`/jobs/${id}`, { method: "PATCH", body: JSON.stringify(data) }) });
}
export function useDeleteJob() {
  return useMutation({ mutationFn: ({ id }: { id: string }) => apiFetch(`/jobs/${id}`, { method: "DELETE" }) });
}
export function useUpdateJobStatus() {
  return useMutation({ mutationFn: ({ id, data }: { id: string; data: any }) => apiFetch(`/jobs/${id}/status`, { method: "PATCH", body: JSON.stringify(data) }) });
}

// ─────────── Profile ───────────
export function useUpdateUserProfile() {
  return useMutation({ mutationFn: ({ data }: { data: any }) => apiFetch("/users/profile", { method: "PATCH", body: JSON.stringify(data) }) });
}

// ─────────── Company ───────────
export function useCreateCompany() {
  return useMutation({ mutationFn: ({ data }: { data: any }) => apiFetch("/companies/my", { method: "POST", body: JSON.stringify(data) }) });
}
export function useUpdateMyCompany() {
  return useMutation({ mutationFn: ({ data }: { data: any }) => apiFetch("/companies/my", { method: "PATCH", body: JSON.stringify(data) }) });
}

// ─────────── Notifications ───────────
export function useMarkNotificationAsRead() {
  return useMutation({ mutationFn: ({ id }: { id: string }) => apiFetch(`/notifications/${id}/read`, { method: "PATCH" }) });
}
export function useMarkAllNotificationsAsRead() {
  return useMutation({ mutationFn: () => apiFetch("/notifications/read-all", { method: "PATCH" }) });
}

// ─────────── Admin ───────────
export function useAdminUpdateUserStatus() {
  return useMutation({ mutationFn: ({ id, data }: { id: string; data: any }) => apiFetch(`/admin/users/${id}/status`, { method: "PATCH", body: JSON.stringify(data) }) });
}
export function useAdminDeleteUser() {
  return useMutation({ mutationFn: ({ id }: { id: string }) => apiFetch(`/admin/users/${id}`, { method: "DELETE" }) });
}
export function useAdminDeleteJob() {
  return useMutation({ mutationFn: ({ id }: { id: string }) => apiFetch(`/admin/jobs/${id}`, { method: "DELETE" }) });
}
