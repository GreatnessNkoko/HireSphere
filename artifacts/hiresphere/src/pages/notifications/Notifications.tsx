import { Loader2, Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import { useListNotifications } from "@workspace/api-client-react";
import { useMarkNotificationAsRead, useMarkAllNotificationsAsRead } from "@/lib/api";

export default function Notifications() {
  const { data: notifications, isLoading, refetch } = useListNotifications();
  const markOne = useMarkNotificationAsRead();
  const markAll = useMarkAllNotificationsAsRead();

  const handleMarkAll = async () => {
    await markAll.mutateAsync();
    refetch();
  };

  const handleMarkOne = async (id: number) => {
    await markOne.mutateAsync({ id: String(id) });
    refetch();
  };

  const unread = (notifications ?? []).filter((n: any) => !n.readStatus).length;

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Notifications</h1>
            {unread > 0 && <p className="text-sm text-muted-foreground">{unread} unread</p>}
          </div>
          {unread > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAll}>
              <CheckCheck className="h-4 w-4 mr-2" /> Mark all read
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : (
          <>
            {(notifications ?? []).length === 0 ? (
              <div className="bg-white rounded-xl border p-12 text-center">
                <Bell className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground">No notifications yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {(notifications ?? []).map((n: any) => (
                  <div
                    key={n.id}
                    onClick={() => !n.readStatus && handleMarkOne(n.id)}
                    className={`bg-white rounded-xl border p-4 transition-all cursor-pointer ${!n.readStatus ? "border-primary/30 hover:bg-primary/4" : "hover:bg-muted/40"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 h-2 w-2 rounded-full flex-shrink-0 ${!n.readStatus ? "bg-primary" : "bg-transparent"}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium ${!n.readStatus ? "text-foreground" : "text-muted-foreground"}`}>{n.title}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                        <p className="text-xs text-muted-foreground/60 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
