import { Sparkles, Clock, FlaskConical, CalendarClock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type FeatureStatus = "coming-soon" | "in-progress" | "beta" | "future";

const CONFIG: Record<FeatureStatus, { label: string; icon: typeof Sparkles; variant: "default" | "warning" | "secondary" }> = {
  "coming-soon": { label: "Coming Soon", icon: Clock, variant: "warning" },
  "in-progress": { label: "In Progress", icon: Sparkles, variant: "default" },
  beta: { label: "Beta", icon: FlaskConical, variant: "secondary" },
  future: { label: "Future Update", icon: CalendarClock, variant: "warning" },
};

export function StatusBadge({ status, className }: { status: FeatureStatus; className?: string }) {
  const { label, icon: Icon, variant } = CONFIG[status];
  return (
    <Badge variant={variant} className={cn("gap-1", className)}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}
