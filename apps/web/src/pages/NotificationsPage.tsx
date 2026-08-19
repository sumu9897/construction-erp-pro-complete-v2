import { Bell, CheckCheck, Trash2 } from "lucide-react";
import {
  useDeleteNotificationMutation,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";

export function NotificationsPage() {
  const q = useNotificationsQuery();
  const [read] = useMarkNotificationReadMutation();
  const [readAll] = useMarkAllNotificationsReadMutation();
  const [remove] = useDeleteNotificationMutation();
  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;
  return (
    <div>
      <PageHeader
        eyebrow="Alerts"
        title="Notification Center"
        description="Approval, billing, payment, project, material and deadline alerts."
        actions={
          <Button variant="secondary" onClick={() => readAll()}>
            <CheckCheck size={16} />
            Mark all read
          </Button>
        }
      />
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell size={18} />
            <b>Notifications</b>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {q.data?.data.length ? (
            <div className="divide-y divide-slate-100">
              {q.data.data.map((n: any) => (
                <div
                  key={n._id}
                  className={`flex items-start gap-2 px-5 py-4 ${n.isRead ? "bg-white" : "bg-teal/5"}`}
                >
                  <button
                    onClick={() => !n.isRead && read(n._id)}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold">{n.title}</div>
                        <div className="mt-1 text-sm text-slate-500">
                          {n.message}
                        </div>
                        <div className="mt-2 text-xs text-slate-400">
                          {n.category} ·{" "}
                          {new Date(n.createdAt).toLocaleString()}
                        </div>
                      </div>
                      {!n.isRead && (
                        <span className="mt-1 h-2.5 w-2.5 rounded-full bg-teal" />
                      )}
                    </div>
                  </button>
                  <button
                    title="Delete notification"
                    onClick={() => remove(n._id)}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState
                title="No notifications"
                description="New project and financial alerts will appear here."
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
