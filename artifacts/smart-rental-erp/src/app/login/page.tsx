"use client";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import ThreeBackground from "@/components/ThreeBackground";
import Button from "@/components/ui/Button";

export default function Login() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin@smartrental.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [load, setLoad] = useState(false);

  if (user) { router.replace("/dashboard"); return null; }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoad(true);
    setError("");
    try { await login(email, password); router.replace("/dashboard"); }
    catch (err: any) { setError(err.message || "Login failed"); setLoad(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800">
      <ThreeBackground />
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative z-10 w-full max-w-sm">
        <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <motion.div initial={{ rotate: -180, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.8 }} className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center font-bold text-2xl text-white mb-4 shadow-lg">SR</motion.div>
            <h1 className="text-3xl font-bold text-white">SmartRental</h1>
            <p className="text-sm text-slate-300 mt-1">Equipment Rental Management</p>
          </div>
          {error && <div className="bg-red-500/10 border border-red-400/30 text-red-200 px-3 py-2.5 rounded-xl text-sm mb-4">{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-300 ml-1">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300 ml-1">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} required type="password" className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <Button type="submit" disabled={load} className="w-full bg-indigo-500 hover:bg-indigo-400 shadow-lg shadow-indigo-500/30">{load ? "Signing in..." : "Sign In"}</Button>
          </form>
          <p className="text-xs text-center text-slate-400 mt-6">Default: admin@smartrental.com / admin123</p>
        </div>
      </motion.div>
    </div>
  );
}
