"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { MaintenanceLog } from "@/lib/api";
import { Plus, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import { Card } from "../AnimatedCard";

const statusColor: Record<string, string> = { PENDING: "bg-yellow-100 text-yellow-700", IN_PROGRESS: "bg-blue-100 text-blue-700", COMPLETED: "bg-green-100 text-green-700" };

export default function MaintenancePage() {
  const [items, setItems] = useState<(MaintenanceLog & { equipmentName?: string })[]>([]);
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [form, setForm] = useState({ equipmentId: "", issue: "", assignedTechnician: "", notes: "" });
  const [showForm, setShowForm] = useState(false);

  async function load() {
    const data = await api.maintenance.list();
    const mapped = (data.data || []).map((m: any) => ({ ...m, equipmentName: m.equipment?.name || m.equipmentId }));
    setItems(mapped);
  }
  useEffect(() => { load(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await api.maintenance.create({ ...form, equipmentId: form.equipmentId });
    setForm({ equipmentId: "", issue: "", assignedTechnician: "", notes: "" });
    setShowForm(false); load();
  }
  async function complete(id: string) { await api.maintenance.complete(id); load(); }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h2 className="text-xl font-bold text-slate-800">Maintenance</h2>
        <Button onClick={async () => { if (!showForm) { const data = await api.equipment.list("", 1, 200); setEquipmentList(data.data); } setShowForm(!showForm); }}><Plus size={14}/> New</Button>
      </div>

      {showForm && (
        <Card>
          <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <select className="input" value={form.equipmentId} onChange={(e) => setForm({ ...form, equipmentId: e.target.value })} required>
              <option value="">Select equipment</option>
              {equipmentList.map((eq) => (<option key={eq.id} value={eq.id}>{eq.name}</option>))}
            </select>
            <input className="input" placeholder="Issue" value={form.issue} onChange={(e) => setForm({ ...form, issue: e.target.value })} required/>
            <input className="input" placeholder="Technician" value={form.assignedTechnician} onChange={(e) => setForm({ ...form, assignedTechnician: e.target.value })}/>
            <input className="input" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}/>
            <Button type="submit" variant="primary">Create</Button>
          </form>
        </Card>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm"><thead><tr className="border-b border-slate-100">
            <th className="text-left px-4 py-3 text-slate-500 font-medium">Equipment</th>
            <th className="text-left px-4 py-3 text-slate-500 font-medium">Issue</th>
            <th className="text-left px-4 py-3 text-slate-500 font-medium">Status</th>
            <th className="text-left px-4 py-3 text-slate-500 font-medium">Technician</th>
            <th className="text-left px-4 py-3 text-slate-500 font-medium">Created</th>
            <th className="px-4 py-3 text-slate-500 font-medium">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((m, index) => (
              <motion.tr key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.03 }} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">{m.equipmentName}</td>
                <td className="px-4 py-3">{m.issue}</td>
                <td className="px-4 py-3"><span className={"px-2.5 py-0.5 rounded-full text-xs font-medium " + (statusColor[m.repairStatus] || "bg-gray-100")}>{m.repairStatus}</span></td>
                <td className="px-4 py-3">{m.assignedTechnician || "—"}</td>
                <td className="px-4 py-3">{String(m.createdAt).slice(0, 10)}</td>
                <td className="px-4 py-3 text-center">
                  {m.repairStatus !== "COMPLETED" && <button onClick={() => complete(m.id)} className="text-xs bg-green-500 text-white px-3 py-1.5 rounded-xl hover:bg-green-600 transition-colors shadow"><CheckCircle2 size={14}/> Complete</button>}
                </td>
              </motion.tr>
            ))}
            {items.length === 0 && <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-400">No maintenance logs</td></tr>}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
  );
}
