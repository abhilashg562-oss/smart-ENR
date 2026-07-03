import { motion, InputHTMLAttributes } from "framer-motion";
import { forwardRef } from "react";

const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = "", ...props }, ref) => (
    <motion.input
      ref={ref}
      whileFocus={{ scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white/80 focus:outline-none focus:ring-2 focus:ring-slate-300 placeholder:text-slate-400 ${className}`}
      {...props}
    />
  )
);
Input.displayName = "Input";
export default Input;
