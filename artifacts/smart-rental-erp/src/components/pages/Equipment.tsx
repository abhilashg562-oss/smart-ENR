"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Equipment } from "@/lib/api";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Card } from "../AnimatedCard";

export default function EquipmentPage() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ name: "", category: "", serialNumber: "", dailyRate: "", description: "", status: "AVAILABLE" as const });
  const [editing, setEditing] = useState<string | null>(null);

  async function load() { const data = await api.equipment.list(q, 1, 50); setItems(data.data); }
  useEffect(() => { load(); }, [q]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) { await api.equipment.update(editing, { ...form, dailyRate: Number(form.dailyRate) }); setEditing(null); }
    else { await api.equipment.create({ ...form, dailyRate: Number(form.dailyRate) }); }
    setForm({ name: "", category: "", serialNumber: "", dailyRate: "", description: "", status: "AVAILABLE" });
    load();
  }
  async function remove(id: string) { if (!confirm("Delete?")) return; await api.equipment.remove(id); load(); }
  function startEdit(item: Equipment) { setEditing(item.id); setForm({ name: item.name, category: item.category, serialNumber: item.serialNumber, dailyRate: String(item.dailyRate), description: item.description || "", status: item.status }); }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Equipment Inventory</h2>
        <div className="relative w-64"><Search size={16} className="absolute left-3 top-2.5 text-slate-400"/><Input value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" placeholder="Search equipment..." /></div>
      </div>
      <Card>
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-7 gap-3">
          <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="sm:col-span-2"/>
          <Input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required/>
          <Input placeholder="Serial #" value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} required/>
          <Input placeholder="Daily $" type="number" value={form.dailyRate} onChange={(e) => setForm({ ...form, dailyRate: e.target.value })} required/>
          <select className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white/80 focus:outline-none focus:ring-2 focus:ring-slate-300" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
            <option value="AVAILABLE">AVAILABLE</option><option value="BOOKED">BOOKED</option><option value="RENTED">RENTED</option><option value="MAINTENANCE">MAINTENANCE</option>
          </select>
          <Button type="submit" variant="primary">{editing ? "Update" : (<><Plus size={14}/> Add</>)}</Button>
          <Input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-3"/>
          {editing && <Button type="button" variant="ghost" onClick={() => { setEditing(null); setForm({ name: "", category: "", serialNumber: "", dailyRate: "", description: "", status: "AVAILABLE" }); }}>Cancel</Button>}
        </form>
      </Card>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-100">
              <th className="text-left px-4 py-3 text-slate-500 font-medium">Name</th><th className="text-left px-4 py-3 text-slate-500 font-medium">Category</th><th className="text-left px-4 py-3 text-slate-500 font-medium">Serial #</th>
              <th className="text-right px-4 py-3 text-slate-500 font-medium">Rate</th><th className="text-left px-4 py-3 text-slate-500 font-medium">Status</th><th className="px-4 py-3 text-slate-500 font-medium">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, i) => (
                <motion.tr key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium">{item.name}</td><td className="px-4 py-3">{item.category}</td><td className="px-4 py-3 font-mono text-xs">{item.serialNumber}</td>
                  <td className="px-4 py-3 text-right font-medium">${Number(item.dailyRate).toFixed(2)}</td>
                  <td className="px-4 py-3"><StatusBadge status={item.status}/></td>
                  <td className="px-4 py-3 flex justify-center gap-2">
                    <button onClick={() => startEdit(item)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"><Pencil size={14}/></button>
                    <button onClick={() => remove(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"><Trash2 size={14}/></button>
                  </td>
                </motion.tr>
              ))}
              {items.length === 0 && <tr><td colSpan={6} className="px-4 py-12 text-center text-slate-400">No equipment found</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = { AVAILABLE: "bg-green-100 text-green-700", BOOKED: "bg-yellow-100 text-yellow-700", RENTED: "bg-blue-100 text-blue-700", MAINTENANCE: "bg-red-100 text-red-700" };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || "bg-gray-100"}`}>{status}</span>;
}
