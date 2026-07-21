import type { LucideIcon } from "lucide-react";
import { StatusBadge, type FeatureStatus } from "@/components/shared/StatusBadge";

export function FeaturePageHeader({
  icon: Icon,
  title,
  description,
  status = "coming-soon",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  status?: FeatureStatus;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-brand shadow-lg shadow-primary/25">
          <Icon className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <StatusBadge status={status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  );
}
