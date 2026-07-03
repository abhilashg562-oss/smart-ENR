"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Card } from "../AnimatedCard";

export default function ReturnsPage() {
  const [items, setItems] = useState<any[]>([]);

  async function load() {
    const data = await api.rentals.list();
    setItems(data.data.filter((r: any) => r.status === "ACTIVE"));
  }
  useEffect(() => { load(); }, []);

  async function returnRental(id: string, damage: boolean) {
    await api.rentals.return(id, { damageDetected: damage, damageNotes: damage ? "Damage on return" : "" });
    load();
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Returns</h2>
      {items.length === 0 && (
        <Card>
          <p className="text-slate-400 text-center py-12">No active rentals to return.</p>
        </Card>
      )}
      <div className="space-y-4">
        {items.map((r, i) => (
          <motion.div key={r.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white/80 backdrop-blur-xl border border-slate-100 shadow-lg rounded-3xl p-5 flex items-center justify-between hover:shadow-2xl transition-all duration-300">
            <div>
              <div className="font-medium text-slate-800">{r.customer?.fullName || r.customerId}</div>
              <div className="text-sm text-slate-500">{String(r.startDate).slice(0, 10)} → {String(r.endDate).slice(0, 10)}</div>
            </div>
            <div className="text-xs text-slate-500 font-medium px-2 py-1 bg-slate-100 rounded-xl">{r.items?.map((i: any) => i.equipment?.name).join(", ") || r.id}</div>
            <div className="flex gap-2">
              <button onClick={() => returnRental(r.id, false)} className="flex items-center gap-1.5 bg-green-500 text-white px-3 py-1.5 rounded-xl text-sm hover:bg-green-600 transition-colors shadow-md hover:shadow-lg">
                <CheckCircle2 size={14}/> Good
              </button>
              <button onClick={() => returnRental(r.id, true)} className="flex items-center gap-1.5 bg-amber-500 text-white px-3 py-1.5 rounded-xl text-sm hover:bg-amber-600 transition-colors shadow-md hover:shadow-lg">
                <XCircle size={14}/> Damaged
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
