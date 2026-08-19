import {
  AlertTriangle,
  BarChart3,
  FileSpreadsheet,
  HardHat,
  ReceiptText,
  WalletCards,
} from "lucide-react";
import { useDelayedProjectsQuery } from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";
import { StatusBadge } from "../components/ui/Badge";
import { shortDate } from "../utils/format";
export function ReportsPage() {
  const q = useDelayedProjectsQuery();
  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;
  const reportGroups = [
    [
      "Project Reports",
      HardHat,
      [
        "Project Summary",
        "Project Progress",
        "Activity Timeline",
        "Daily Work Report",
        "Floor-wise Progress",
        "BOQ Progress",
        "Measurement Report",
        "Material Consumption",
        "Expense Report",
        "Project Profit/Loss",
      ],
    ],
    [
      "Financial Reports",
      ReceiptText,
      [
        "Invoice Report",
        "Payment Report",
        "Due Report",
        "Advance Report",
        "Retention Report",
        "Supplier Due",
        "Contractor Due",
        "Profit/Loss",
      ],
    ],
    [
      "Export Center",
      FileSpreadsheet,
      [
        "PDF report templates",
        "Excel workbook export",
        "CSV register export",
        "Print views",
      ],
    ],
  ] as const;
  return (
    <div>
      <PageHeader
        eyebrow="Analytics & reporting"
        title="Reports"
        description="Project, financial and client reporting structure built on normalized server-side records and access-scoped queries."
      />
      <div className="grid gap-4 xl:grid-cols-3">
        {reportGroups.map(([name, Icon, items]) => (
          <Card key={name}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Icon size={18} className="text-slate-400" />
                <div className="font-semibold">{name}</div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {items.map((x) => (
                  <div
                    key={x}
                    className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-700"
                  >
                    {x}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-4">
        <CardHeader>
          <div className="flex items-center gap-3">
            <AlertTriangle size={18} className="text-red-500" />
            <div>
              <div className="font-semibold">
                Delayed Project Exception Report
              </div>
              <div className="text-xs text-slate-500">
                Live projects currently flagged by schedule/progress rules
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {q.data?.data.length ? (
            <div className="divide-y divide-slate-100">
              {q.data.data.map((p) => (
                <div
                  key={p._id}
                  className="grid gap-3 py-3 md:grid-cols-[1fr_180px_120px] md:items-center"
                >
                  <div>
                    <div className="font-semibold">{p.projectName}</div>
                    <div className="text-xs text-slate-500">
                      {p.projectCode} · planned completion{" "}
                      {shortDate(p.plannedEndDate)}
                    </div>
                  </div>
                  <div className="text-sm">
                    Actual progress <b>{Math.round(p.progressPercentage)}%</b>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No delayed projects" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
