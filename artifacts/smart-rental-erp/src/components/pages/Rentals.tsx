"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Calendar, Plus, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Card } from "../AnimatedCard";

export default function RentalsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [form, setForm] = useState({ customerId: "", startDate: "", endDate: "", equipmentIds: [] as string[], notes: "" });

  async function load() { const data = await api.rentals.list(); setItems(data.data); }
  useEffect(() => { load(); }, []);

  async function loadData() {
    const [c, e] = await Promise.all([api.customers.list("", 1, 100), api.equipment.list("", 1, 100)]);
    setCustomers(c.data); setEquipmentList(e.data);
  }
  useEffect(() => { if (showForm) loadData(); }, [showForm]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await api.rentals.create(form);
    setShowForm(false); setForm({ customerId: "", startDate: "", endDate: "", equipmentIds: [], notes: "" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Rentals</h2>
        <Button onClick={() => setShowForm(!showForm)} variant="primary"><Plus size={14}/> New Rental</Button>
      </div>

      {showForm && (
        <Card>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select className="input" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required>
                <option value="">Select customer</option>
                {customers.map((c) => (<option key={c.id} value={c.id}>{c.fullName} — {c.email}</option>))}
              </select>
              <Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required/>
              <Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required/>
              <select className="input" value={form.equipmentIds[0] || ""} onChange={(e) => setForm({ ...form, equipmentIds: e.target.value ? [e.target.value] : [] })} required>
                <option value="">Select equipment</option>
                {equipmentList.filter((eq: any) => eq.status === "AVAILABLE").map((eq: any) => (<option key={eq.id} value={eq.id}>{eq.name} (${Number(eq.dailyRate).toFixed(2)}/day)</option>))}
              </select>
            </div>
            <div className="flex gap-3">
              <Button type="submit" variant="primary">Create Rental</Button>
              <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setForm({ customerId: "", startDate: "", endDate: "", equipmentIds: [], notes: "" }); }}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-700">Active Rentals</h3>
          <button onClick={load} className="p-2 rounded-xl hover:bg-slate-100 transition-colors"><RefreshCw size={16}/></button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm"><thead><tr className="border-b border-slate-100">
            <th className="text-left px-4 py-3 text-slate-500 font-medium">ID</th>
            <th className="text-left px-4 py-3 text-slate-500 font-medium">Customer</th>
            <th className="text-left px-4 py-3 text-slate-500 font-medium">Start</th>
            <th className="text-left px-4 py-3 text-slate-500 font-medium">End</th>
            <th className="text-right px-4 py-3 text-slate-500 font-medium">Total</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((r, i) => (
              <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs">{r.id.slice(0, 8)}</td>
                <td className="px-4 py-3">{r.customer?.fullName || r.customerId}</td>
                <td className="px-4 py-3">{String(r.startDate).slice(0, 10)}</td>
                <td className="px-4 py-3">{String(r.endDate).slice(0, 10)}</td>
                <td className="px-4 py-3 text-right font-medium">${Number(r.totalCost || 0).toFixed(2)}</td>
              </motion.tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} className="px-4 py-12 text-center text-slate-400">No rentals yet</td></tr>}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
  );
}
