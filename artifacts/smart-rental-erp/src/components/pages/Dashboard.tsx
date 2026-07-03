"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { DashboardStats } from "@/lib/api";
import { gsap } from "gsap";
import { Calendar, PackagePlus, DollarSign, Activity } from "lucide-react";
import { Card, FadeIn } from "../AnimatedCard";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.dashboard.stats().then((data) => {
      setStats(data);
      setLoading(false);
      gsap.fromTo(".stat-card", { opacity: 0, y: 20, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, stagger: 0.08, duration: 0.5, ease: "back.out(1.2)" });
    }).catch(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Active Rentals", value: String(stats?.activeRentals ?? 0), icon: <Calendar className="text-blue-500" />, color: "from-blue-500/10 to-blue-600/5" },
    { label: "Available Equipment", value: String(stats?.availableEquipment ?? 0), icon: <PackagePlus className="text-green-500" />, color: "from-green-500/10 to-green-600/5" },
    { label: "Monthly Revenue", value: `$${Number(stats?.monthlyRevenue ?? 0).toFixed(2)}`, icon: <DollarSign className="text-amber-500" />, color: "from-amber-500/10 to-amber-600/5" },
    { label: "Recent Activity", value: "—", icon: <Activity className="text-purple-500" />, color: "from-purple-500/10 to-purple-600/5" },
  ];

  return (
    <div className="space-y-6">
      <motion.h2 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent">
        Dashboard
      </motion.h2>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="bg-white/40 rounded-3xl h-24 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card, i) => (
            <FadeIn key={card.label} delay={i * 0.1}>
              <div className="stat-card bg-white/80 backdrop-blur-xl border border-slate-100 shadow-lg rounded-3xl p-5 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-default">
                <div className={`inline-flex p-2.5 rounded-2xl bg-gradient-to-br ${card.color} mb-3`}>{card.icon}</div>
                <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">{card.label}</div>
                <div className="text-3xl font-bold mt-1 text-slate-900">{card.value}</div>
              </div>
            </FadeIn>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card delay={0.3}>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><Calendar size={18} className="text-blue-500" /> Upcoming Returns</h3>
          {stats?.upcomingReturns?.length ? (
            <ul className="text-sm text-slate-600 divide-y">{stats.upcomingReturns.map((r: any) => (<li key={r.id} className="py-2.5 flex justify-between hover:bg-slate-50 rounded px-2 transition-colors"><span className="font-mono text-xs">{r.id.slice(0, 8)}</span><span>{String(r.endDate).slice(0, 10)}</span></li>))}</ul>
          ) : <p className="text-slate-400 text-sm">No upcoming returns scheduled.</p>}
        </Card>
        <Card delay={0.4}>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2"><Activity size={18} className="text-purple-500" /> Equipment Utilization</h3>
          {stats?.equipmentUtilization?.length ? (
            <ul className="text-sm text-slate-600 divide-y">{stats.equipmentUtilization.map((u) => (<li key={u.category} className="py-2.5 flex justify-between hover:bg-slate-50 rounded px-2 transition-colors"><span className="capitalize">{u.category}</span><span className="font-medium">{u.rented}/{u.total} rented</span></li>))}</ul>
          ) : <p className="text-slate-400 text-sm">No data available yet.</p>}
        </Card>
      </div>
    </div>
  );
}
