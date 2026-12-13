import { Link, Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, GraduationCap, CheckSquare, Sparkles } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { Aurora } from "@/components/shared/Aurora";
import { PageTransition } from "@/components/shared/PageTransition";

const CHIPS = [
  { icon: CheckSquare, label: "Tasks synced", offset: "top-[14%] left-[8%]", delay: 0 },
  { icon: GraduationCap, label: "Classroom connected", offset: "top-[62%] left-[4%]", delay: 0.4 },
  { icon: Sparkles, label: "Goals on track", offset: "top-[38%] right-[6%]", delay: 0.8 },
];

export function AuthLayout() {
  return (
    <div className="theme-nova flex min-h-svh">
      <div className="relative hidden w-[44%] shrink-0 overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Aurora />
        <div className="glass-strong absolute inset-3 -z-10 rounded-[32px]" />

        <Link to="/">
          <Logo />
        </Link>

        <div className="relative flex-1">
          {CHIPS.map((chip) => (
            <motion.div
              key={chip.label}
              className={`glass absolute ${chip.offset} flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium shadow-lg`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: [0, -10, 0] }}
              transition={{ opacity: { duration: 0.6, delay: chip.delay }, y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: chip.delay } }}
            >
              <chip.icon className="h-3.5 w-3.5 text-primary" />
              {chip.label}
            </motion.div>
          ))}
        </div>

        <motion.blockquote
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <p className="font-serif text-3xl font-medium leading-tight">
            "Calm, precise, and built to make your semester feel manageable again."
          </p>
          <footer className="mt-4 text-sm text-muted-foreground">— The NeuroNest team</footer>
        </motion.blockquote>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-y-auto px-4 py-10">
        <div className="pointer-events-none absolute inset-0 -z-10 lg:hidden">
          <Aurora />
        </div>
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to home
          </Link>
          <Link to="/" className="mb-8 flex justify-center lg:hidden">
            <Logo />
          </Link>
          <div className="glass-strong rounded-2xl p-8 shadow-2xl shadow-black/10">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </div>
      </div>
    </div>
  );
}
