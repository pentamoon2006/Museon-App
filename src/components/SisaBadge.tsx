import { motion } from 'motion/react';

interface SisaBadgeProps {
  label?: string;
}

export function SisaBadge({ label = 'Sisa 7' }: SisaBadgeProps) {
  return (
    <motion.span
      animate={{ scale: [1, 1.03, 1] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      className="relative inline-flex items-center overflow-hidden rounded-md border border-[#9A3412]/30 bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#9A3412] whitespace-nowrap shrink-0"
    >
      <span
        aria-hidden="true"
        className="sisa-shimmer-bar pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent"
      />
      <span className="relative z-10 font-mono-tabular">{label}</span>
    </motion.span>
  );
}
