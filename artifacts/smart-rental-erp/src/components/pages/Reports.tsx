"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import type { EquipmentUtilization } from "@/lib/api";
import { Card } from "../AnimatedCard";
import { motion } from "framer-motion";

const COLORS = ["#3b82f6", "#ef4444", "#f59e0b", "#10b981"];

export default function ReportsPage() {
  const [util, setUtil] = useState<EquipmentUtilization[]>([]);

  useEffect(() => { api.reports.equipmentUtilization().then((data) => setUtil(data)); }, []);

  const pie = util.map((u) => ({ name: u.category, value: u.total - String(u.available) }));
  const bar = util.map((u) => ({ category: u.category, available: Number(u.available), rented: Number(u.rented), maintenance: Number(u.maintenance) }));

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Reports</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card delay={0.2}>
          <h3 className="font-medium text-slate-700 mb-4 flex items-center gap-2"><span className="w-2 h-2 bg-blue-500 rounded-full"/> Utilization by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bar} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0"/>
              <XAxis dataKey="category" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}/>
              <Bar dataKey="available" fill="#10b981" radius={[4,4,0,0]} name="Available" animationDuration={1000} />
              <Bar dataKey="rented" fill="#3b82f6" radius={[4,4,0,0]} name="Rented" animationDuration={1000} />
              <Bar dataKey="maintenance" fill="#ef4444" radius={[4,4,0,0]} name="Maintenance" animationDuration={1000} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        {pie.length > 0 && (
          <Card delay={0.3}>
            <h3 className="font-medium text-slate-700 mb-4 flex items-center gap-2"><span className="w-2 h-2 bg-indigo-500 rounded-full"/> Rented Split</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={60} paddingAngle={4} animationDuration={1000}>
                  {pie.map((_, idx) => (<Cell key={idx} fill={COLORS[idx % COLORS.length]} stroke="white" strokeWidth={2}/>))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}/>
              </PieChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-xs text-slate-400 text-center">
        Reports are powered by real-time data from the API. More reports coming soon.
      </motion.div>
    </div>
  );
}
