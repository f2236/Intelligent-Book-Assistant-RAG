import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Custom brand mark: three connected nodes cradled in a soft frame — "neuro" (network) nested in "nest" (the frame). */
function LogoMark() {
  return (
    <motion.span
      whileHover={{ scale: 1.06, rotate: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 15 }}
      className="relative grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-gradient-brand shadow-lg shadow-primary/30"
    >
      <svg viewBox="0 0 28 28" fill="none" className="h-[19px] w-[19px]" aria-hidden="true">
        <path
          d="M6 19.5C6 12 9.5 6.5 14 6.5s8 5.5 8 13"
          stroke="var(--primary-foreground)"
          strokeOpacity="0.55"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line x1="9.4" y1="18.4" x2="14.2" y2="10.8" stroke="var(--primary-foreground)" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="14.2" y1="10.8" x2="18.8" y2="17.6" stroke="var(--primary-foreground)" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="9.2" cy="19.2" r="2.1" fill="var(--primary-foreground)" />
        <circle cx="14.2" cy="10.6" r="2.3" fill="var(--primary-foreground)" />
        <circle cx="19" cy="18" r="2.1" fill="var(--primary-foreground)" />
      </svg>
    </motion.span>
  );
}

export function Logo({ className, iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {!iconOnly && (
        <span className="font-serif text-[1.35rem] font-medium tracking-tight">
          Neuro<span className="text-gradient">Nest</span>
        </span>
      )}
    </span>
  );
}
