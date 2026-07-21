import { useState } from "react";
import { Timer, Play, Pause, RotateCcw, Settings2 } from "lucide-react";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useComingSoon } from "@/store/comingSoonStore";

const SESSIONS = [
  { label: "Focus", minutes: 25 },
  { label: "Short break", minutes: 5 },
  { label: "Long break", minutes: 15 },
];

export function PomodoroPage() {
  const [mode, setMode] = useState("Focus");
  const openComingSoon = useComingSoon();
  const current = SESSIONS.find((s) => s.label === mode)!;
  const circumference = 2 * Math.PI * 120;

  const triggerComingSoon = () =>
    openComingSoon("Pomodoro Timer", { description: "Focus session tracking is still in development.", eta: "Sprint 4" });

  return (
    <div className="space-y-6">
      <FeaturePageHeader icon={Timer} title="Pomodoro" description="Structured focus sessions with short, restorative breaks." />

      <Card>
        <CardContent className="flex flex-col items-center gap-6 py-10">
          <Tabs value={mode} onValueChange={setMode}>
            <TabsList>
              {SESSIONS.map((s) => (
                <TabsTrigger key={s.label} value={s.label}>
                  {s.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="relative grid h-64 w-64 place-items-center">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 260 260">
              <circle cx="130" cy="130" r="120" fill="none" stroke="var(--color-muted)" strokeWidth="10" />
              <circle
                cx="130"
                cy="130"
                r="120"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * 0.28}
              />
            </svg>
            <div className="text-center">
              <p className="text-5xl font-bold tabular-nums">{String(current.minutes).padStart(2, "0")}:00</p>
              <p className="mt-1 text-sm text-muted-foreground">{mode} session</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button size="lg" onClick={triggerComingSoon}>
              <Play className="h-4 w-4" /> Start
            </Button>
            <Button size="icon" variant="outline" onClick={triggerComingSoon}>
              <Pause className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="outline" onClick={triggerComingSoon}>
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={triggerComingSoon}>
              <Settings2 className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="h-2 w-2 rounded-full bg-muted" />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">0 of 4 sessions completed today</p>
        </CardContent>
      </Card>
    </div>
  );
}
