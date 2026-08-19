import {
  AlertTriangle,
  Building2,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardCheck,
  FolderKanban,
  HandCoins,
  HardHat,
  ReceiptText,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import {
  useDashboardQuery,
  useDelayedProjectsQuery,
} from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { StatCard } from "../components/ui/StatCard";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";
import { RevenueChart } from "../components/charts/RevenueChart";
import { ProjectHealthChart } from "../components/charts/ProjectHealthChart";
import { compactMoney, money, pct, shortDate } from "../utils/format";
import { StatusBadge } from "../components/ui/Badge";
import { Link } from "react-router-dom";
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
export function DashboardPage() {
  const { data, isLoading, isError } = useDashboardQuery();
  const delayed = useDelayedProjectsQuery();
  if (isLoading) return <LoadingPanel label="Loading enterprise dashboard…" />;
  if (isError || !data) return <ErrorPanel />;
  const d = data.data,
    c = d.cards;
  const chart = d.monthlyRevenue.map((x) => ({
    month: `${months[x._id.month - 1]} ${String(x._id.year).slice(-2)}`,
    revenue: x.revenue,
  }));
  return (
    <div>
      <PageHeader
        eyebrow="Executive workspace"
        title="Construction Operations Dashboard"
        description="Portfolio-level delivery, billing, cash collection, costs and delay exposure from live project data."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Projects"
          value={c.projects}
          detail={`${c.running} currently running`}
          icon={HardHat}
        />
        <StatCard
          label="Contract Value"
          value={compactMoney(c.contractValue)}
          detail="Across accessible projects"
          icon={FolderKanban}
        />
        <StatCard
          label="Total Billed"
          value={compactMoney(c.totalBilled)}
          detail={`Received ${compactMoney(c.totalReceived)}`}
          icon={ReceiptText}
        />
        <StatCard
          label="Outstanding"
          value={compactMoney(c.totalDue)}
          detail="Billed less received"
          icon={HandCoins}
          alert={c.totalDue > 0}
        />
        <StatCard
          label="Portfolio Profit"
          value={compactMoney(c.totalProfit)}
          detail={`Expenses ${compactMoney(c.totalExpenses)}`}
          icon={TrendingUp}
        />
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <Card>
          <CardHeader>
            <div>
              <div className="font-semibold">Revenue trend</div>
              <div className="text-xs text-slate-500">
                Net payable value by bill month
              </div>
            </div>
            <CircleDollarSign className="text-slate-400" size={18} />
          </CardHeader>
          <CardContent>
            <RevenueChart data={chart} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div>
              <div className="font-semibold">Project health</div>
              <div className="text-xs text-slate-500">
                Current automated project status
              </div>
            </div>
            <ChartNoAxesCombined className="text-slate-400" size={18} />
          </CardHeader>
          <CardContent>
            <ProjectHealthChart
              running={c.running}
              completed={c.completed}
              delayed={c.delayed}
              other={c.projects - c.running - c.completed - c.delayed}
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                ["Running", c.running, "bg-sky-500"],
                ["Completed", c.completed, "bg-emerald-600"],
                ["Delayed", c.delayed, "bg-red-600"],
                [
                  "Other",
                  Math.max(0, c.projects - c.running - c.completed - c.delayed),
                  "bg-slate-500",
                ],
              ].map(([label, value, tone]: any) => (
                <div
                  key={label}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                >
                  <span className="flex items-center gap-2 text-slate-500">
                    <span className={`h-2 w-2 rounded-full ${tone}`} />
                    {label}
                  </span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.3fr_.7fr]">
        <Card>
          <CardHeader>
            <div>
              <div className="font-semibold">Delayed projects</div>
              <div className="text-xs text-slate-500">
                Projects requiring schedule recovery attention
              </div>
            </div>
            <Link to="/reports" className="text-xs font-semibold text-teal">
              View reports
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {delayed.data?.data?.length ? (
              <div className="divide-y divide-slate-100">
                {delayed.data.data.slice(0, 6).map((p) => (
                  <Link
                    key={p._id}
                    to={`/projects/${p._id}/overview`}
                    className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">
                        {p.projectName}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {p.projectCode} · planned end{" "}
                        {shortDate(p.plannedEndDate)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="hidden text-right sm:block">
                        <div className="text-xs font-semibold">
                          {pct(p.progressPercentage)}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          actual progress
                        </div>
                      </div>
                      <StatusBadge status={p.status} />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-5">
                <EmptyState
                  title="No delayed projects"
                  description="Portfolio currently has no projects flagged as delayed."
                />
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div>
              <div className="font-semibold">Control room</div>
              <div className="text-xs text-slate-500">
                High-level portfolio controls
              </div>
            </div>
            <ClipboardCheck size={18} className="text-slate-400" />
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Clients", value: c.clients, icon: Building2 },
              {
                label: "Completed projects",
                value: c.completed,
                icon: ClipboardCheck,
              },
              {
                label: "Delayed projects",
                value: c.delayed,
                icon: AlertTriangle,
              },
              {
                label: "Total expenses",
                value: money(c.totalExpenses),
                icon: WalletCards,
              },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Icon size={16} />
                  {label}
                </span>
                <strong className="text-sm">{value}</strong>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
