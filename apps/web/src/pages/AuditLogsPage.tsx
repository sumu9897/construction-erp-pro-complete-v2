import { ShieldCheck } from "lucide-react";
import { useAuditLogsQuery } from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";
export function AuditLogsPage() {
  const q = useAuditLogsQuery();
  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;
  const rows = q.data?.data ?? [];
  return (
    <div>
      <PageHeader
        eyebrow="Governance"
        title="Audit Logs"
        description="Append-oriented history of important project, financial, approval and master-data changes."
      />
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="text-slate-400" />
            <div>
              <div className="font-semibold">Immutable operational history</div>
              <div className="text-xs text-slate-500">
                Normal users do not receive delete/update APIs for audit
                records.
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {rows.length ? (
            <div className="space-y-3">
              {rows.map((r: any) => (
                <div
                  key={r._id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-teal">
                        {r.action} · {r.entityType}
                      </div>
                      <div className="mt-1 text-sm font-semibold">
                        {r.userId?.name || "System / unknown user"}{" "}
                        <span className="font-normal text-slate-400">
                          ({r.userId?.role || "—"})
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">
                      {new Date(r.createdAt).toLocaleString()}
                    </div>
                  </div>
                  {r.metadata && (
                    <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 text-[11px] text-slate-300">
                      {JSON.stringify(r.metadata, null, 2)}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No audit events yet" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
