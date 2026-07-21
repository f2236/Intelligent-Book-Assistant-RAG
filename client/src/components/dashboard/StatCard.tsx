import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { TiltCard } from "@/components/shared/TiltCard";
import { CountUp } from "@/components/shared/CountUp";
import { cn } from "@/lib/utils";

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = "primary",
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  accent?: "primary" | "secondary" | "accent" | "success";
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <TiltCard maxTilt={7}>
        <Card className="transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/10">
          <CardContent className="flex items-start justify-between pt-6">
            <div>
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="mt-2 text-2xl font-bold tracking-tight">
                {typeof value === "number" ? <CountUp value={value} /> : value}
              </p>
              {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
            </div>
            <motion.div
              whileHover={{ scale: 1.1, rotate: 6 }}
              transition={{ type: "spring", stiffness: 300, damping: 15 }}
              className={cn(
                "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
                accent === "primary" && "bg-primary/15 text-primary",
                accent === "secondary" && "bg-secondary/20 text-secondary-foreground",
                accent === "accent" && "bg-accent/20 text-accent-foreground",
                accent === "success" && "bg-success/15 text-success"
              )}
            >
              <Icon className="h-5 w-5" />
            </motion.div>
          </CardContent>
        </Card>
      </TiltCard>
    </motion.div>
  );
}
