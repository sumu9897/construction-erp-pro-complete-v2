import { useState } from "react";
import {
  Boxes,
  PackageSearch,
  Pencil,
  Plus,
  Trash2,
  Truck,
  Warehouse as WarehouseIcon,
} from "lucide-react";
import {
  useCreateMaterialMutation,
  useCreatePurchaseMutation,
  useCreateSupplierMutation,
  useCreateWarehouseMutation,
  useDeleteMaterialMutation,
  useDeletePurchaseMutation,
  useDeleteSupplierMutation,
  useDeleteWarehouseMutation,
  useMaterialsQuery,
  usePurchasesQuery,
  useSuppliersQuery,
  useUpdateMaterialMutation,
  useUpdatePurchaseMutation,
  useUpdateSupplierMutation,
  useUpdateWarehouseMutation,
  useWarehousesQuery,
} from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";
import { money, shortDate } from "../utils/format";
export function SupplyRegistryPage({
  mode,
}: {
  mode: "materials" | "warehouse" | "suppliers" | "purchases";
}) {
  const materials = useMaterialsQuery(undefined, {
    skip: mode !== "materials",
  });
  const warehouses = useWarehousesQuery(undefined, {
    skip: mode !== "warehouse" && mode !== "purchases",
  });
  const suppliers = useSuppliersQuery(undefined, {
    skip: mode !== "suppliers" && mode !== "purchases",
  });
  const purchases = usePurchasesQuery(undefined, {
    skip: mode !== "purchases",
  });
  const q =
    mode === "materials"
      ? materials
      : mode === "warehouse"
        ? warehouses
        : mode === "suppliers"
          ? suppliers
          : purchases;
  const [cm] = useCreateMaterialMutation(),
    [um] = useUpdateMaterialMutation(),
    [dm] = useDeleteMaterialMutation();
  const [cw] = useCreateWarehouseMutation(),
    [uw] = useUpdateWarehouseMutation(),
    [dw] = useDeleteWarehouseMutation();
  const [cs] = useCreateSupplierMutation(),
    [us] = useUpdateSupplierMutation(),
    [ds] = useDeleteSupplierMutation();
  const [cp] = useCreatePurchaseMutation(),
    [up] = useUpdatePurchaseMutation(),
    [dp] = useDeletePurchaseMutation();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>({
    name: "",
    category: "Civil",
    unit: "Bag",
    reorderLevel: "100",
    type: "Central",
    location: "Dhaka",
    company: "",
    phone: "",
    supplierId: "",
    warehouseId: "",
    date: new Date().toISOString().slice(0, 10),
    description: "Construction material",
    quantity: "1",
    rate: "0",
    vat: "0",
    discount: "0",
  });
  const meta = {
    materials: [
      "Materials",
      "Master material catalog and stock control configuration.",
      Boxes,
    ],
    warehouse: [
      "Warehouses",
      "Central and project warehouse network.",
      WarehouseIcon,
    ],
    suppliers: [
      "Suppliers",
      "Supplier master and procurement relationships.",
      PackageSearch,
    ],
    purchases: [
      "Purchases",
      "Purchase register linked to suppliers, projects and warehouses.",
      Truck,
    ],
  }[mode] as [string, string, any];
  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;
  const rows = q.data?.data ?? [];
  const Icon = meta[2];
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "materials")
      await cm({
        name: form.name,
        category: form.category,
        unit: form.unit,
        reorderLevel: Number(form.reorderLevel),
      }).unwrap();
    if (mode === "warehouse")
      await cw({
        name: form.name,
        type: form.type,
        location: form.location,
      }).unwrap();
    if (mode === "suppliers")
      await cs({
        name: form.name,
        company: form.company,
        phone: form.phone,
        status: "Active",
      }).unwrap();
    if (mode === "purchases")
      await cp({
        supplierId: form.supplierId,
        warehouseId: form.warehouseId,
        date: form.date,
        items: [
          {
            description: form.description,
            quantity: Number(form.quantity),
            rate: Number(form.rate),
            unit: "Unit",
          },
        ],
        vat: Number(form.vat),
        discount: Number(form.discount),
      }).unwrap();
    setOpen(false);
  };
  const edit = async (r: any) => {
    if (mode === "materials") {
      const name = window.prompt("Material name", r.name);
      if (name) await um({ id: r._id, body: { name } });
    }
    if (mode === "warehouse") {
      const name = window.prompt("Warehouse name", r.name);
      if (name) await uw({ id: r._id, body: { name } });
    }
    if (mode === "suppliers") {
      const name = window.prompt("Supplier name", r.name);
      if (name) await us({ id: r._id, body: { name } });
    }
    if (mode === "purchases") {
      const status = window.prompt(
        "Payment status",
        r.paymentStatus || "Unpaid",
      );
      if (status) await up({ id: r._id, body: { paymentStatus: status } });
    }
  };
  const remove = async (r: any) => {
    if (
      !window.confirm(`Archive ${r.name || r.purchaseCode || "this record"}?`)
    )
      return;
    if (mode === "materials") await dm(r._id);
    if (mode === "warehouse") await dw(r._id);
    if (mode === "suppliers") await ds(r._id);
    if (mode === "purchases") await dp(r._id);
  };
  return (
    <div>
      <PageHeader
        eyebrow="Supply chain"
        title={meta[0]}
        description={`${meta[1]} Full create, update and archive actions are API-authorized and audited.`}
        actions={
          <Button onClick={() => setOpen((v) => !v)}>
            <Plus size={16} />
            Add record
          </Button>
        }
      />
      {open && (
        <Card className="mb-5">
          <CardContent>
            <form onSubmit={submit} className="grid gap-4 md:grid-cols-3">
              {mode === "materials" && (
                <>
                  <F label="Material name">
                    <input
                      required
                      className="input-basic"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </F>
                  <F label="Category">
                    <input
                      className="input-basic"
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                    />
                  </F>
                  <F label="Unit">
                    <input
                      required
                      className="input-basic"
                      value={form.unit}
                      onChange={(e) =>
                        setForm({ ...form, unit: e.target.value })
                      }
                    />
                  </F>
                  <F label="Reorder level">
                    <input
                      type="number"
                      className="input-basic"
                      value={form.reorderLevel}
                      onChange={(e) =>
                        setForm({ ...form, reorderLevel: e.target.value })
                      }
                    />
                  </F>
                </>
              )}
              {mode === "warehouse" && (
                <>
                  <F label="Warehouse name">
                    <input
                      required
                      className="input-basic"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </F>
                  <F label="Type">
                    <select
                      className="input-basic"
                      value={form.type}
                      onChange={(e) =>
                        setForm({ ...form, type: e.target.value })
                      }
                    >
                      <option>Central</option>
                      <option>Project</option>
                    </select>
                  </F>
                  <F label="Location">
                    <input
                      className="input-basic"
                      value={form.location}
                      onChange={(e) =>
                        setForm({ ...form, location: e.target.value })
                      }
                    />
                  </F>
                </>
              )}
              {mode === "suppliers" && (
                <>
                  <F label="Supplier name">
                    <input
                      required
                      className="input-basic"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                    />
                  </F>
                  <F label="Company">
                    <input
                      className="input-basic"
                      value={form.company}
                      onChange={(e) =>
                        setForm({ ...form, company: e.target.value })
                      }
                    />
                  </F>
                  <F label="Phone">
                    <input
                      className="input-basic"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                    />
                  </F>
                </>
              )}
              {mode === "purchases" && (
                <>
                  <F label="Supplier">
                    <select
                      required
                      className="input-basic"
                      value={form.supplierId}
                      onChange={(e) =>
                        setForm({ ...form, supplierId: e.target.value })
                      }
                    >
                      <option value="">Select</option>
                      {suppliers.data?.data.map((s: any) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </F>
                  <F label="Warehouse">
                    <select
                      required
                      className="input-basic"
                      value={form.warehouseId}
                      onChange={(e) =>
                        setForm({ ...form, warehouseId: e.target.value })
                      }
                    >
                      <option value="">Select</option>
                      {warehouses.data?.data.map((w: any) => (
                        <option key={w._id} value={w._id}>
                          {w.name}
                        </option>
                      ))}
                    </select>
                  </F>
                  <F label="Date">
                    <input
                      type="date"
                      className="input-basic"
                      value={form.date}
                      onChange={(e) =>
                        setForm({ ...form, date: e.target.value })
                      }
                    />
                  </F>
                  <F label="Item description">
                    <input
                      required
                      className="input-basic"
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                    />
                  </F>
                  <F label="Quantity">
                    <input
                      type="number"
                      min="0"
                      className="input-basic"
                      value={form.quantity}
                      onChange={(e) =>
                        setForm({ ...form, quantity: e.target.value })
                      }
                    />
                  </F>
                  <F label="Rate">
                    <input
                      type="number"
                      min="0"
                      className="input-basic"
                      value={form.rate}
                      onChange={(e) =>
                        setForm({ ...form, rate: e.target.value })
                      }
                    />
                  </F>
                </>
              )}
              <div className="md:col-span-3">
                <Button>Save record</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Icon size={18} className="text-slate-400" />
            <div>
              <div className="font-semibold">{meta[0]} register</div>
              <div className="text-xs text-slate-500">
                Normalized supply-chain collection
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {rows.length ? (
            <div className="divide-y divide-slate-100">
              {rows.map((r: any) => (
                <div
                  key={r._id}
                  className="grid gap-3 px-5 py-4 md:grid-cols-[1.3fr_1fr_1fr_auto_auto] md:items-center"
                >
                  <div>
                    <div className="font-semibold">
                      {r.name ||
                        r.company ||
                        r.purchaseCode ||
                        r.materialCode ||
                        r.warehouseCode}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {r.materialCode ||
                        r.warehouseCode ||
                        r.supplierCode ||
                        r.purchaseCode ||
                        "Master record"}
                    </div>
                  </div>
                  <div className="text-sm text-slate-600">
                    {r.category ||
                      r.type ||
                      r.company ||
                      r.supplierId?.name ||
                      "—"}
                  </div>
                  <div className="text-xs text-slate-500">
                    {r.date
                      ? shortDate(r.date)
                      : r.unit || r.location || r.phone || "—"}
                  </div>
                  <div className="text-right text-sm font-bold">
                    {r.total != null
                      ? money(r.total)
                      : r.reorderLevel != null
                        ? `Reorder ${r.reorderLevel}`
                        : r.status || r.paymentStatus || ""}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" onClick={() => edit(r)}>
                      <Pencil size={14} />
                    </Button>
                    <Button variant="ghost" onClick={() => remove(r)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState title={`No ${meta[0].toLowerCase()} records`} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-xs font-semibold text-slate-600">
      {label}
      {children}
    </label>
  );
}
