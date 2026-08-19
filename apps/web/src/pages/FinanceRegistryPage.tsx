import {
  useAllExpensesQuery,
  useAllPaymentsQuery,
  useInvoicesQuery,
} from "../features/api/api";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";
import { StatusBadge } from "../components/ui/Badge";
import { money, shortDate } from "../utils/format";
import { CircleDollarSign, ReceiptText, WalletCards } from "lucide-react";
export function FinanceRegistryPage({
  mode,
}: {
  mode: "invoices" | "payments" | "expenses";
}) {
  const invoices = useInvoicesQuery();
  const payments = useAllPaymentsQuery();
  const expenses = useAllExpensesQuery();
  const q =
    mode === "invoices" ? invoices : mode === "payments" ? payments : expenses;
  const meta = {
    invoices: {
      title: "Invoices & Bills",
      description:
        "Portfolio-wide billing register with project and client references.",
      icon: ReceiptText,
    },
    payments: {
      title: "Payments",
      description: "Portfolio-wide collection and payment record register.",
      icon: CircleDollarSign,
    },
    expenses: {
      title: "Expenses",
      description: "Project cost register across accessible projects.",
      icon: WalletCards,
    },
  }[mode];
  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;
  const rows = q.data?.data ?? [];
  const Icon = meta.icon;
  return (
    <div>
      <PageHeader
        eyebrow="Financial control"
        title={meta.title}
        description={meta.description}
      />
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Icon size={18} className="text-slate-400" />
            <div>
              <div className="font-semibold">{meta.title} register</div>
              <div className="text-xs text-slate-500">
                Access-scoped server data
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
                    {mode === "invoices"
                      ? [
                          "Document",
                          "Project",
                          "Client",
                          "Date",
                          "Type",
                          "Net Payable",
                          "Paid",
                          "Status",
                        ].map((h) => (
                          <th key={h} className="px-4 py-3">
                            {h}
                          </th>
                        ))
                      : mode === "payments"
                        ? [
                            "Payment",
                            "Project",
                            "Date",
                            "Method",
                            "Reference",
                            "Amount",
                          ].map((h) => (
                            <th key={h} className="px-4 py-3">
                              {h}
                            </th>
                          ))
                        : [
                            "Expense",
                            "Project",
                            "Date",
                            "Category",
                            "Vendor",
                            "Amount",
                            "Status",
                          ].map((h) => (
                            <th key={h} className="px-4 py-3">
                              {h}
                            </th>
                          ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r: any) =>
                    mode === "invoices" ? (
                      <tr key={r._id} className="text-sm">
                        <td className="px-4 py-3 font-semibold">
                          {r.invoiceNumber}
                        </td>
                        <td className="px-4 py-3">
                          {r.projectId?.projectName || "—"}
                          <div className="text-xs text-slate-400">
                            {r.projectId?.projectCode}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {r.clientId?.companyName || "—"}
                        </td>
                        <td className="px-4 py-3">{shortDate(r.billDate)}</td>
                        <td className="px-4 py-3">{r.billType}</td>
                        <td className="px-4 py-3 text-right font-bold">
                          {money(r.netPayable)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {money(r.paidAmount)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={r.status} />
                        </td>
                      </tr>
                    ) : mode === "payments" ? (
                      <tr key={r._id} className="text-sm">
                        <td className="px-4 py-3 font-semibold">
                          {r.paymentCode}
                        </td>
                        <td className="px-4 py-3">
                          {r.projectId?.projectName || "—"}
                          <div className="text-xs text-slate-400">
                            {r.projectId?.projectCode}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {shortDate(r.paymentDate)}
                        </td>
                        <td className="px-4 py-3">{r.paymentMethod}</td>
                        <td className="px-4 py-3">
                          {r.transactionReference || "—"}
                        </td>
                        <td className="px-4 py-3 text-right font-bold">
                          {money(r.amount)}
                        </td>
                      </tr>
                    ) : (
                      <tr key={r._id} className="text-sm">
                        <td className="px-4 py-3 font-semibold">
                          {r.expenseCode}
                        </td>
                        <td className="px-4 py-3">
                          {r.projectId?.projectName || "Company-level"}
                          <div className="text-xs text-slate-400">
                            {r.projectId?.projectCode}
                          </div>
                        </td>
                        <td className="px-4 py-3">{shortDate(r.date)}</td>
                        <td className="px-4 py-3">{r.category}</td>
                        <td className="px-4 py-3">{r.vendor || "—"}</td>
                        <td className="px-4 py-3 text-right font-bold">
                          {money(r.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={r.status} />
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <EmptyState title={`No ${mode} found`} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
