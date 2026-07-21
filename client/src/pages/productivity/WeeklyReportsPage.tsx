import { FileBarChart, Download, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useComingSoon } from "@/store/comingSoonStore";
import { cn } from "@/lib/utils";

const REPORTS = [
  { week: "Jul 14 – Jul 20", completion: 88, change: 6, tasks: 24, goals: 2 },
  { week: "Jul 7 – Jul 13", completion: 82, change: -3, tasks: 21, goals: 1 },
  { week: "Jun 30 – Jul 6", completion: 85, change: 9, tasks: 27, goals: 3 },
  { week: "Jun 23 – Jun 29", completion: 76, change: -5, tasks: 18, goals: 1 },
];

export function WeeklyReportsPage() {
  const openComingSoon = useComingSoon();

  return (
    <div className="space-y-6">
      <FeaturePageHeader icon={FileBarChart} title="Weekly Reports" description="A recap of your productivity, delivered every Monday." />

      <div className="space-y-3">
        {REPORTS.map((r) => (
          <Card key={r.week}>
            <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">{r.week}</p>
                <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{r.tasks} tasks completed</span>
                  <span>·</span>
                  <span>{r.goals} goal(s) progressed</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-lg font-bold">{r.completion}%</p>
                  <Badge variant={r.change >= 0 ? "success" : "destructive"} className={cn("gap-1")}>
                    {r.change >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {Math.abs(r.change)}%
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openComingSoon("Weekly Reports", { description: "PDF export is still in development.", eta: "Sprint 4" })}
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
