import { useEffect, useMemo, useState } from "react";
import { Copy, FileSignature, Plus, Printer, Save, Trash2, X } from "lucide-react";
import { useParams } from "react-router-dom";
import {
  useCreateWorkOrderMutation,
  useDeleteWorkOrderMutation,
  useProjectsQuery,
  useUpdateWorkOrderMutation,
  useWorkOrdersQuery,
} from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { EmptyState, ErrorPanel, LoadingPanel } from "../components/ui/State";

const TERM_LABELS = [
  "ঠিকাদার কর্তৃক সরবরাহযোগ্য জনবল/সরঞ্জাম/মালামাল",
  "মালিক পক্ষ কর্তৃক সরবরাহযোগ্য মালামাল/সুবিধা",
  "ঢালাই/সাটারিং/রড/ফিনিশিং সংক্রান্ত বিশেষ শর্ত",
  "অগ্রিম অর্থ ও কর্তনের নিয়ম",
  "কাজ সম্পন্ন করার সময়সীমা",
  "বিশেষ আইটেম/অতিরিক্ত কাজের বিল নির্ধারণ",
  "পানি/গ্যাস/বিদ্যুৎ/জেনারেটর/অন্যান্য দায়ভার",
  "অন্যান্য শর্ত",
];

const emptyItems = () => Array.from({ length: 5 }, () => ({ description: "", rate: "", unit: "" }));
const emptyPayments = () => Array.from({ length: 4 }, (_, i) => ({ stage: String(i + 1), progress: "", payment: "" }));
const emptyTerms = () => Array.from({ length: 8 }, () => "");
const today = () => new Date().toISOString().slice(0, 10);

const initialForm = () => ({
  projectId: "",
  date: today(),
  reference: "",
  subject: "",
  status: "Draft",
  items: emptyItems(),
  terms: emptyTerms(),
  payments: emptyPayments(),
  specialNote: "",
  owner: { name: "", designation: "", phone: "" },
  contractor: { name: "", designation: "", phone: "" },
});

type FormState = ReturnType<typeof initialForm>;

function dateDisplay(value: string) {
  if (!value) return "";
  const [y, m, d] = value.slice(0, 10).split("-");
  return [d, m, y].filter(Boolean).join("-");
}

function signatureLine(person: { name: string; designation: string; phone: string }) {
  return [person.name, person.designation, person.phone].filter(Boolean).join(" / ");
}

export function WorkOrdersPage() {
  const { id: routeProjectId = "" } = useParams();
  const projects = useProjectsQuery({ page: 1, limit: 100 });
  const list = useWorkOrdersQuery(routeProjectId ? { projectId: routeProjectId } : undefined);
  const [createWorkOrder, createState] = useCreateWorkOrderMutation();
  const [updateWorkOrder, updateState] = useUpdateWorkOrderMutation();
  const [deleteWorkOrder] = useDeleteWorkOrderMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCode, setEditingCode] = useState("");
  const [form, setForm] = useState<FormState>(() => ({ ...initialForm(), projectId: routeProjectId }));

  useEffect(() => {
    if (routeProjectId) setForm((f) => ({ ...f, projectId: routeProjectId }));
  }, [routeProjectId]);

  const selectedProject = useMemo(
    () => projects.data?.data.find((p) => p._id === form.projectId),
    [projects.data, form.projectId],
  );

  const reset = () => {
    setEditingId(null);
    setEditingCode("");
    setForm({ ...initialForm(), projectId: routeProjectId });
  };

  const loadOrder = (w: any, duplicate = false) => {
    const project = typeof w.projectId === "object" ? w.projectId?._id : w.projectId;
    setEditingId(duplicate ? null : w._id);
    setEditingCode(duplicate ? "" : w.workOrderCode || "");
    setForm({
      projectId: project || routeProjectId,
      date: w.date ? String(w.date).slice(0, 10) : today(),
      reference: duplicate ? "" : w.reference || "",
      subject: w.subject || "",
      status: duplicate ? "Draft" : w.status || "Draft",
      items: w.items?.length ? w.items.map((x: any) => ({ description: x.description || "", rate: x.rate || "", unit: x.unit || "" })) : emptyItems(),
      terms: Array.from({ length: Math.max(8, w.terms?.length || 0) }, (_, i) => w.terms?.[i] || ""),
      payments: w.payments?.length ? w.payments.map((x: any, i: number) => ({ stage: x.stage || String(i + 1), progress: x.progress || "", payment: x.payment || "" })) : emptyPayments(),
      specialNote: w.specialNote || "",
      owner: { name: w.owner?.name || "", designation: w.owner?.designation || "", phone: w.owner?.phone || "" },
      contractor: { name: w.contractor?.name || "", designation: w.contractor?.designation || "", phone: w.contractor?.phone || "" },
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async () => {
    if (!form.projectId) return window.alert("প্রথমে Project নির্বাচন করুন।");
    if (!form.subject.trim()) return window.alert("বিষয় লিখুন।");
    const body = {
      date: form.date,
      reference: form.reference,
      subject: form.subject,
      status: form.status,
      items: form.items,
      terms: form.terms,
      payments: form.payments,
      specialNote: form.specialNote,
      owner: form.owner,
      contractor: form.contractor,
    };
    try {
      if (editingId) {
        const r: any = await updateWorkOrder({ id: editingId, body }).unwrap();
        setEditingCode(r.data?.workOrderCode || editingCode);
      } else {
        const r: any = await createWorkOrder({ projectId: form.projectId, body }).unwrap();
        setEditingId(r.data?._id || null);
        setEditingCode(r.data?.workOrderCode || "");
      }
    } catch (e: any) {
      window.alert(e?.data?.message || "Save করা যায়নি।");
    }
  };

  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, { description: "", rate: "", unit: "" }] }));
  const addPayment = () => setForm((f) => ({ ...f, payments: [...f.payments, { stage: String(f.payments.length + 1), progress: "", payment: "" }] }));
  const addTerm = () => setForm((f) => ({ ...f, terms: [...f.terms, ""] }));
  const busy = createState.isLoading || updateState.isLoading;

  if (projects.isLoading || list.isLoading) return <LoadingPanel />;
  if (projects.isError || list.isError) return <ErrorPanel message="Work Order module could not be loaded." />;

  return (
    <div className="workorder-module">
      <PageHeader
        eyebrow="সহজ কার্যাদেশ সিস্টেম"
        title="Work Order / Quotation Builder"
        description="ফর্মে তথ্য লিখুন, ডান পাশে A4 preview দেখুন, Save করুন এবং Print → Save as PDF ব্যবহার করুন।"
        actions={
          <>
            <Button variant="secondary" onClick={reset}><Plus size={16} />New</Button>
            <Button variant="secondary" onClick={() => window.print()}><Printer size={16} />Print / PDF</Button>
            <Button onClick={save} disabled={busy}><Save size={16} />{editingId ? "Update" : "Save"}</Button>
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(420px,0.9fr)_minmax(620px,1.1fr)]">
        <div className="space-y-5 print:hidden">
          <Card>
            <CardHeader><div className="flex items-center gap-2"><FileSignature size={18} /><b>মূল তথ্য</b></div><span className="text-xs text-slate-400">{editingCode || "New draft"}</span></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <label className="text-xs font-semibold md:col-span-2">Project
                <select className="input-basic" value={form.projectId} disabled={Boolean(routeProjectId)} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                  <option value="">Select project</option>
                  {projects.data?.data.map((p) => <option key={p._id} value={p._id}>{p.projectCode} · {p.projectName}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold">তারিখ<input type="date" className="input-basic" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
              <label className="text-xs font-semibold">রেফারেন্স<input className="input-basic" placeholder="যেমন: WO/2026/001" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></label>
              <label className="text-xs font-semibold md:col-span-2">বিষয়<input className="input-basic" placeholder="কাজের ধরন / কার্যাদেশের বিষয়" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></label>
              <label className="text-xs font-semibold">Status<select className="input-basic" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Draft</option><option>Issued</option><option>Cancelled</option></select></label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><b>কাজের বিবরণ ও দর</b><Button type="button" variant="secondary" onClick={addItem}><Plus size={14} />Row</Button></CardHeader>
            <CardContent className="space-y-3">
              {form.items.map((item, i) => (
                <div key={i} className="grid grid-cols-[34px_1fr_92px_72px_34px] items-end gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-2">
                  <div className="pb-3 text-center text-xs font-bold text-slate-400">{String(i + 1).padStart(2, "0")}</div>
                  <label className="text-[11px] font-semibold">কাজের বিবরণ<input className="input-basic" value={item.description} onChange={(e) => setForm((f) => ({ ...f, items: f.items.map((x, n) => n === i ? { ...x, description: e.target.value } : x) }))} /></label>
                  <label className="text-[11px] font-semibold">দর<input className="input-basic" value={item.rate} onChange={(e) => setForm((f) => ({ ...f, items: f.items.map((x, n) => n === i ? { ...x, rate: e.target.value } : x) }))} /></label>
                  <label className="text-[11px] font-semibold">একক<input className="input-basic" placeholder="sft" value={item.unit} onChange={(e) => setForm((f) => ({ ...f, items: f.items.map((x, n) => n === i ? { ...x, unit: e.target.value } : x) }))} /></label>
                  <button type="button" aria-label="Remove row" className="mb-2 grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => setForm((f) => ({ ...f, items: f.items.filter((_, n) => n !== i) }))}><X size={15} /></button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><b>শর্তাবলী</b><Button type="button" variant="secondary" onClick={addTerm}><Plus size={14} />Condition</Button></CardHeader>
            <CardContent className="space-y-3">
              {form.terms.map((term, i) => (
                <label key={i} className="block text-xs font-semibold"><span className="leading-5">{i + 1}। {TERM_LABELS[i] || `অতিরিক্ত শর্ত ${i - 7}`}</span>
                  <textarea className="mt-1.5 min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/10" placeholder="এখানে লিখুন" value={term} onChange={(e) => setForm((f) => ({ ...f, terms: f.terms.map((x, n) => n === i ? e.target.value : x) }))} />
                </label>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><b>পেমেন্ট সিডিউল</b><Button type="button" variant="secondary" onClick={addPayment}><Plus size={14} />Stage</Button></CardHeader>
            <CardContent className="space-y-3">
              {form.payments.map((p, i) => (
                <div key={i} className="grid grid-cols-[70px_1fr_1fr_34px] items-end gap-2">
                  <label className="text-[11px] font-semibold">ধাপ<input className="input-basic" value={p.stage} onChange={(e) => setForm((f) => ({ ...f, payments: f.payments.map((x, n) => n === i ? { ...x, stage: e.target.value } : x) }))} /></label>
                  <label className="text-[11px] font-semibold">কাজের অগ্রগতি<input className="input-basic" value={p.progress} onChange={(e) => setForm((f) => ({ ...f, payments: f.payments.map((x, n) => n === i ? { ...x, progress: e.target.value } : x) }))} /></label>
                  <label className="text-[11px] font-semibold">পরিশোধ<input className="input-basic" placeholder="% / টাকা" value={p.payment} onChange={(e) => setForm((f) => ({ ...f, payments: f.payments.map((x, n) => n === i ? { ...x, payment: e.target.value } : x) }))} /></label>
                  <button type="button" className="mb-2 grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => setForm((f) => ({ ...f, payments: f.payments.filter((_, n) => n !== i) }))}><X size={15} /></button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><b>নোট ও স্বাক্ষর</b></CardHeader>
            <CardContent className="space-y-4">
              <label className="text-xs font-semibold">বিশেষ নোট<textarea className="mt-1.5 min-h-20 w-full rounded-xl border border-slate-200 p-3 text-sm" value={form.specialNote} onChange={(e) => setForm({ ...form, specialNote: e.target.value })} /></label>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-3"><b className="text-sm">মালিক/কোম্পানির স্বাক্ষর</b><input className="input-basic" placeholder="নাম" value={form.owner.name} onChange={(e) => setForm({ ...form, owner: { ...form.owner, name: e.target.value } })} /><input className="input-basic" placeholder="পদবি" value={form.owner.designation} onChange={(e) => setForm({ ...form, owner: { ...form.owner, designation: e.target.value } })} /><input className="input-basic" placeholder="মোবাইল" value={form.owner.phone} onChange={(e) => setForm({ ...form, owner: { ...form.owner, phone: e.target.value } })} /></div>
                <div className="rounded-xl border border-slate-200 p-3"><b className="text-sm">ঠিকাদার/নিবেদক</b><input className="input-basic" placeholder="নাম" value={form.contractor.name} onChange={(e) => setForm({ ...form, contractor: { ...form.contractor, name: e.target.value } })} /><input className="input-basic" placeholder="পদবি" value={form.contractor.designation} onChange={(e) => setForm({ ...form, contractor: { ...form.contractor, designation: e.target.value } })} /><input className="input-basic" placeholder="মোবাইল" value={form.contractor.phone} onChange={(e) => setForm({ ...form, contractor: { ...form.contractor, phone: e.target.value } })} /></div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="xl:sticky xl:top-24 xl:self-start">
          <div className="mb-2 flex items-center justify-between print:hidden"><div className="text-sm font-bold text-slate-700">A4 Live Preview</div><div className="text-xs text-slate-400">Print-ready</div></div>
          <div className="print-sheet mx-auto min-h-[1120px] w-full max-w-[794px] bg-white px-5 py-6 text-[13px] leading-[1.45] text-black shadow-xl ring-1 ring-slate-200 sm:px-8 sm:py-8">
            <div className="text-center"><h2 className="text-[18px] font-bold">কার্যাদেশ / কোটেশন</h2>{editingCode && <div className="mt-1 text-[11px] text-slate-500">{editingCode} · {form.status}</div>}</div>
            <table className="mt-5 w-full border-collapse text-[12px]"><tbody><tr><td className="wo-label">প্রকল্প:</td><td className="wo-value">{selectedProject?.projectName || "—"}</td><td className="wo-label">তারিখ:</td><td className="wo-value">{dateDisplay(form.date) || "—"}</td></tr><tr><td className="wo-label">স্থান:</td><td className="wo-value">{selectedProject?.address || selectedProject?.location || "—"}</td><td className="wo-label">রেফারেন্স:</td><td className="wo-value">{form.reference || editingCode || "—"}</td></tr></tbody></table>
            <div className="mt-5 text-[13px]"><b>বিষয়ঃ</b> <span>{form.subject || "—"}</span></div>
            <table className="mt-3 w-full border-collapse text-[12px]"><thead><tr><th className="wo-th w-[70px]">ক্রঃ নং</th><th className="wo-th">কাজের বিবরণ</th><th className="wo-th w-[180px]">দর / একক</th></tr></thead><tbody>{form.items.map((item, i) => <tr key={i}><td className="wo-td text-center">{String(i + 1).padStart(2, "0")}</td><td className="wo-td">{item.description || ""}</td><td className="wo-td">{item.rate}{item.rate && item.unit ? " / " : ""}{item.unit}</td></tr>)}</tbody></table>
            <div className="mt-4"><b className="underline">শর্তাবলীঃ</b><div className="mt-1 space-y-1">{form.terms.map((term, i) => <div key={i}><b>{i + 1}। {TERM_LABELS[i] || `অতিরিক্ত শর্ত ${i - 7}`}:</b> {term}</div>)}</div></div>
            <div className="mt-4"><b>পেমেন্ট সিডিউল (প্রযোজ্য হলে):</b><table className="mt-2 w-full border-collapse text-[12px]"><thead><tr><th className="wo-th w-[90px]">ধাপ</th><th className="wo-th">কাজের অগ্রগতি</th><th className="wo-th w-[200px]">পরিশোধ</th></tr></thead><tbody>{form.payments.map((p, i) => <tr key={i}><td className="wo-td text-center">{p.stage || i + 1}</td><td className="wo-td">{p.progress}</td><td className="wo-td">{p.payment}</td></tr>)}</tbody></table></div>
            {form.specialNote && <div className="mt-3"><b>বিশেষ নোটঃ</b> {form.specialNote}</div>}
            <div className="mt-10 grid grid-cols-2 gap-14 text-center"><div><div className="mx-auto mb-2 h-8 border-b border-slate-400" /><b>মালিক/কোম্পানির স্বাক্ষর</b><div className="mt-1 text-[11px]">{signatureLine(form.owner)}</div></div><div><div className="mx-auto mb-2 h-8 border-b border-slate-400" /><b>ঠিকাদার/নিবেদক</b><div className="mt-1 text-[11px]">{signatureLine(form.contractor)}</div></div></div>
          </div>
        </div>
      </div>

      <div className="mt-7 print:hidden">
        <Card>
          <CardHeader><div><b>Saved Work Orders</b><div className="text-xs text-slate-500">আগের কার্যাদেশ খুলে Edit, Copy বা Archive করুন।</div></div></CardHeader>
          <CardContent className="p-0">
            {list.data?.data?.length ? <div className="divide-y divide-slate-100">{list.data.data.map((w: any) => {
              const p = typeof w.projectId === "object" ? w.projectId : undefined;
              return <div key={w._id} className="grid gap-3 px-5 py-4 md:grid-cols-[140px_1fr_180px_auto] md:items-center"><div><div className="text-xs font-bold text-teal">{w.workOrderCode}</div><div className="text-[11px] text-slate-400">{String(w.date || "").slice(0, 10)}</div></div><div><b className="text-sm">{w.subject}</b><div className="text-xs text-slate-500">{p ? `${p.projectCode} · ${p.projectName}` : "Project"}</div></div><span className="w-fit rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold">{w.status}</span><div className="flex justify-end gap-1"><Button variant="ghost" onClick={() => loadOrder(w)}>Edit</Button><Button variant="ghost" title="Duplicate" onClick={() => loadOrder(w, true)}><Copy size={15} /></Button><Button variant="ghost" title="Archive" onClick={() => window.confirm("এই Work Order archive করবেন?") && deleteWorkOrder(w._id)}><Trash2 size={15} /></Button></div></div>})}</div> : <div className="p-5"><EmptyState title="No work orders yet" description="উপরের form পূরণ করে প্রথম কার্যাদেশ Save করুন।" /></div>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
