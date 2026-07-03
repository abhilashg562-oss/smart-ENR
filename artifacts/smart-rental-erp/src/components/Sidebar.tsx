"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import {
  LayoutDashboard, Boxes, Users, Calendar, Undo2, Wrench, FileText, LogOut,
} from "lucide-react";

const links = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/equipment", icon: Boxes, label: "Equipment" },
  { href: "/customers", icon: Users, label: "Customers" },
  { href: "/rentals", icon: Calendar, label: "Rentals" },
  { href: "/returns", icon: Undo2, label: "Returns" },
  { href: "/maintenance", icon: Wrench, label: "Maintenance" },
  { href: "/reports", icon: FileText, label: "Reports" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (navRef.current) {
      gsap.from(navRef.current.children, {
        opacity: 0, x: -20, stagger: 0.05, ease: "power2.out", delay: 0.1,
      });
    }
  }, []);

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col fixed h-screen">
      <div className="px-5 h-14 flex items-center border-b border-slate-700/50">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 mr-3 flex items-center justify-center font-bold text-sm">SR</div>
        <span className="font-bold text-lg tracking-tight">SmartRental</span>
      </div>
      <nav ref={navRef} className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                isActive ? "bg-gradient-to-r from-blue-500/20 to-slate-800/50 text-white" : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-100"
              }`}
            >
              <link.icon size={18} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-slate-700/50">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-sm font-bold shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{user?.name}</div>
            <div className="text-xs text-slate-400 capitalize">{user?.role}</div>
          </div>
          <button onClick={logout} className="p-1.5 text-slate-400 hover:text-red-400 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
