import { useState } from "react";
import { Smile, Flame, TrendingUp } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/StatCard";
import { useComingSoon } from "@/store/comingSoonStore";
import { cn } from "@/lib/utils";

const MOODS = [
  { emoji: "😞", label: "Low", value: 1 },
  { emoji: "😕", label: "Meh", value: 2 },
  { emoji: "🙂", label: "Okay", value: 3 },
  { emoji: "😄", label: "Good", value: 4 },
  { emoji: "🤩", label: "Great", value: 5 },
];

const HISTORY = [
  { day: "Mon", mood: 3 },
  { day: "Tue", mood: 4 },
  { day: "Wed", mood: 2 },
  { day: "Thu", mood: 3 },
  { day: "Fri", mood: 4 },
  { day: "Sat", mood: 5 },
  { day: "Sun", mood: 4 },
];

export function MoodTrackerPage() {
  const [selected, setSelected] = useState<number | null>(null);
  const openComingSoon = useComingSoon();

  return (
    <div className="space-y-6">
      <FeaturePageHeader
        icon={Smile}
        title="Mood Tracker"
        description="Log how you're feeling and spot patterns before burnout hits."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard icon={Flame} label="Current streak" value="6 days" accent="accent" />
        <StatCard icon={TrendingUp} label="Weekly average" value="3.6 / 5" accent="success" />
        <StatCard icon={Smile} label="Entries logged" value="42" accent="primary" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How are you feeling today?</CardTitle>
          <CardDescription>Sample UI — logging will save to your wellness history once live.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap justify-center gap-3 py-4">
            {MOODS.map((mood) => (
              <button
                key={mood.value}
                onClick={() => setSelected(mood.value)}
                className={cn(
                  "flex w-20 flex-col items-center gap-2 rounded-2xl border border-transparent p-4 transition-all hover:-translate-y-1 hover:border-primary/30 hover:bg-muted/40",
                  selected === mood.value && "border-primary/50 bg-primary/10"
                )}
              >
                <span className="text-3xl">{mood.emoji}</span>
                <span className="text-xs text-muted-foreground">{mood.label}</span>
              </button>
            ))}
          </div>
          <div className="flex justify-center">
            <Button
              disabled={!selected}
              onClick={() =>
                openComingSoon("Mood Tracker", { description: "Mood logging and history are still in development.", eta: "Sprint 3" })
              }
            >
              Save today's mood
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>7-day trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={HISTORY}>
              <defs>
                <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 5]} hide />
              <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
              <Area type="monotone" dataKey="mood" stroke="var(--color-primary)" strokeWidth={2} fill="url(#moodGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
