"use client";
import { Bell } from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import { useRef } from "react";

export default function Header({ title }: { title: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 100], [0, -10]);
  const scale = useTransform(scrollY, [0, 100], [1, 0.99]);

  return (
    <motion.header
      ref={containerRef}
      style={{ y, scale }}
      className="h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10 transition-all duration-300"
    >
      <motion.h1
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="text-lg font-bold text-slate-800 tracking-tight"
      >
        {title}
      </motion.h1>
      <div className="flex items-center gap-4">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="relative p-2 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <Bell size={18} className="text-slate-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </motion.button>
      </div>
    </motion.header>
  );
}
