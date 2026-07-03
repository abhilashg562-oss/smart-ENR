"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Customer } from "@/lib/api";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { Card } from "../AnimatedCard";

export default function CustomersPage() {
  const [items, setItems] = useState<Customer[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", address: "", idNumber: "", notes: "" });
  const [editing, setEditing] = useState<string | null>(null);

  async function load() { const data = await api.customers.list(q, 1, 25); setItems(data.data); }
  useEffect(() => { load(); }, [q]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) { await api.customers.update(editing, form); setEditing(null); }
    else { await api.customers.create(form); }
    setForm({ fullName: "", email: "", phone: "", address: "", idNumber: "", notes: "" });
    load();
  }
  async function remove(id: string) { if (!confirm("Delete?")) return; await api.customers.remove(id); load(); }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h2 className="text-xl font-bold text-slate-800">Customers</h2><div className="relative w-64"><Search size={16} className="absolute left-3 top-2.5 text-slate-400"/><Input value={q} onChange={(e) => setQ(e.target.value)} className="pl-9" placeholder="Search..."/></div></div>
      <Card>
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-6 gap-3">
          <Input placeholder="Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required/>
          <Input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required/>
          <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required/>
          <Input placeholder="ID Number" value={form.idNumber} onChange={(e) => setForm({ ...form, idNumber: e.target.value })} required/>
          <Input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="sm:col-span-2"/>
          <Input placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="sm:col-span-5"/>
          <Button type="submit" variant="primary">{editing ? "Update" : (<><Plus size={14}/> Add</>)}</Button>
          {editing && <Button type="button" variant="ghost" onClick={() => { setEditing(null); setForm({ fullName: "", email: "", phone: "", address: "", idNumber: "", notes: "" }); }} className="sm:col-span-5">Cancel</Button>}
        </form>
      </Card>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm"><thead><tr className="border-b border-slate-100">
            <th className="text-left px-4 py-3 text-slate-500 font-medium">Name</th><th className="text-left px-4 py-3 text-slate-500 font-medium">Email</th><th className="text-left px-4 py-3 text-slate-500 font-medium">Phone</th><th className="text-left px-4 py-3 text-slate-500 font-medium">ID</th><th className="px-4 py-3 text-slate-500 font-medium">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((c, i) => (
              <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium">{c.fullName}</td><td className="px-4 py-3">{c.email}</td><td className="px-4 py-3">{c.phone}</td><td className="px-4 py-3 font-mono text-xs">{c.idNumber}</td>
                <td className="px-4 py-3 flex justify-center gap-2">
                  <button onClick={() => { setEditing(c.id); setForm({ fullName: c.fullName, email: c.email, phone: c.phone, address: c.address || "", idNumber: c.idNumber, notes: c.notes || "" }); }} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"><Pencil size={14}/></button>
                  <button onClick={() => remove(c.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"><Trash2 size={14}/></button>
                </td>
              </motion.tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5} className="px-4 py-12 text-center text-slate-400">No customers yet</td></tr>}
          </tbody>
        </table>
      </div>
    </Card>
  </div>
  );
}
