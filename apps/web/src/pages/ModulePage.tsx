import { Blocks, ExternalLink } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
export function ModulePage({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: string[];
}) {
  return (
    <div>
      <PageHeader
        eyebrow="ERP module"
        title={title}
        description={description}
      />
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Blocks size={18} className="text-slate-400" />
            <div>
              <div className="font-semibold">{title} capability map</div>
              <div className="text-xs text-slate-500">
                Extension-ready module boundary; no fake provider actions are
                simulated.
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {items.map((x) => (
              <div key={x} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="font-semibold">{x}</div>
                  <ExternalLink size={15} className="text-slate-300" />
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Uses project-scoped records, server authorization and
                  audit-history conventions from the core architecture.
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
