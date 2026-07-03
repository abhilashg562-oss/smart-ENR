"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import Sidebar from "./Sidebar";
import { AnimatedCard } from "./AnimatedCard";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { token, user, loading } = useAuth();
  const router = useRouter();
  const isLoginPage = pathname === "/login";

  useEffect(() => {
    if (!loading && !token && !isLoginPage) router.replace("/login");
  }, [token, loading, isLoginPage, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}><Loader2 size={32} className="text-slate-400"/></motion.div>
      </div>
    );
  }

  if (isLoginPage) return <>{children}</>;

  if (!token && !isLoginPage) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto ml-64">
        <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h1 className="text-lg font-bold bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent">SmartRental ERP</h1>
          <div className="text-sm text-slate-600 capitalize font-medium">{user?.role}</div>
        </motion.header>
        <div className="p-6 max-w-7xl mx-auto">
          <AnimatedCard><div>{children}</div></AnimatedCard>
        </div>
      </main>
    </div>
  );
}
