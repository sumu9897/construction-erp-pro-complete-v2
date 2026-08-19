import { useParams, useNavigate } from "react-router-dom";
import { Building2, FolderKanban, Mail, MapPin, Phone } from "lucide-react";
import { useClientQuery, useProjectsQuery } from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";
import { StatusBadge } from "../components/ui/Badge";
import { Progress } from "../components/ui/Progress";
import { money, shortDate } from "../utils/format";

export function ClientWorkspacePage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const client = useClientQuery(id);
  const projects = useProjectsQuery({ clientId: id, page: 1, limit: 100 });
  if (client.isLoading || projects.isLoading) return <LoadingPanel />;
  if (client.isError || projects.isError)
    return <ErrorPanel message="Client workspace could not be loaded." />;
  const c = client.data?.data;
  const rows = projects.data?.data ?? [];
  const contractValue = rows.reduce(
    (sum, p) => sum + Number(p.contractValue || 0),
    0,
  );
  const avg = rows.length
    ? rows.reduce((sum, p) => sum + Number(p.progressPercentage || 0), 0) /
      rows.length
    : 0;
  return (
    <div>
      <PageHeader
        eyebrow={c?.clientCode || "Client"}
        title={c?.companyName || "Client Workspace"}
        description="Client profile and authorized project portfolio. Financial details remain controlled by project/accounting permissions."
      />
      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 font-semibold">
              <Building2 size={18} />
              Client profile
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <Row label="Type" value={c?.clientType} />
            <Row label="Contact" value={c?.contactPerson} />
            {c?.phone && (
              <div className="flex items-center gap-2 text-slate-600">
                <Phone size={14} />
                {c.phone}
              </div>
            )}
            {c?.email && (
              <div className="flex items-center gap-2 text-slate-600">
                <Mail size={14} />
                {c.email}
              </div>
            )}
            {(c?.address || c?.city) && (
              <div className="flex items-start gap-2 text-slate-600">
                <MapPin size={14} className="mt-0.5" />
                {[c.address, c.city, c.country].filter(Boolean).join(", ")}
              </div>
            )}
          </CardContent>
        </Card>
        <Metric label="Authorized projects" value={String(rows.length)} />
        <Metric
          label="Portfolio contract value"
          value={money(contractValue)}
          sub={`Average progress ${avg.toFixed(1)}%`}
        />
      </div>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FolderKanban size={18} />
            <div>
              <div className="font-semibold">Client projects</div>
              <div className="text-xs text-slate-500">
                Only projects available to your account are shown.
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {rows.length ? (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    {[
                      "Project",
                      "Location",
                      "Start",
                      "Contract",
                      "Progress",
                      "Status",
                    ].map((h) => (
                      <th key={h} className="px-4 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((p) => (
                    <tr
                      key={p._id}
                      onClick={() => navigate(`/projects/${p._id}/overview`)}
                      className="cursor-pointer text-sm hover:bg-slate-50"
                    >
                      <td className="px-4 py-3">
                        <div className="font-semibold">{p.projectName}</div>
                        <div className="text-xs text-teal">{p.projectCode}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {p.location || "—"}
                      </td>
                      <td className="px-4 py-3">{shortDate(p.startDate)}</td>
                      <td className="px-4 py-3 font-semibold">
                        {money(p.contractValue)}
                      </td>
                      <td className="min-w-40 px-4 py-3">
                        <div className="mb-1 text-xs font-semibold">
                          {Number(p.progressPercentage || 0).toFixed(0)}%
                        </div>
                        <Progress value={Number(p.progressPercentage || 0)} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <EmptyState
                title="No accessible projects"
                description="No project for this client is currently assigned to your account."
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-400">{label}</span>
      <span className="text-right font-semibold">{value || "—"}</span>
    </div>
  );
}
function Metric({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="text-xs font-bold uppercase tracking-[.15em] text-slate-400">
          {label}
        </div>
        <div className="mt-3 text-3xl font-bold tracking-tight">{value}</div>
        {sub && <div className="mt-2 text-xs text-slate-500">{sub}</div>}
      </CardContent>
    </Card>
  );
}
