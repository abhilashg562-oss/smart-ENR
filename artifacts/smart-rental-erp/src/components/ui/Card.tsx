import { motion, ReactNode } from "framer-motion";

export function Card({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`bg-white/80 backdrop-blur-xl border border-slate-100 shadow-lg rounded-3xl ${className}`}
    >
      {children}
    </motion.div>
  );
}
