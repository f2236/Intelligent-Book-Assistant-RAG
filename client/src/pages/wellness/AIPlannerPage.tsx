import { Wand2, Sparkles, Clock, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useComingSoon } from "@/store/comingSoonStore";

const WORKLOAD = [
  { day: "Mon", hours: 3.5 },
  { day: "Tue", hours: 2 },
  { day: "Wed", hours: 4.5 },
  { day: "Thu", hours: 1.5 },
  { day: "Fri", hours: 3 },
  { day: "Sat", hours: 5 },
  { day: "Sun", hours: 2.5 },
];

const PLAN = [
  { time: "8:00 – 9:30 AM", task: "Deep work: Algorithms assignment", subject: "Data Structures" },
  { time: "10:00 – 11:00 AM", task: "Review lecture notes", subject: "Linear Algebra" },
  { time: "1:00 – 2:30 PM", task: "Draft research proposal outline", subject: "Research Methods" },
  { time: "4:00 – 5:00 PM", task: "Practice problems", subject: "Statistics" },
];

export function AIPlannerPage() {
  const openComingSoon = useComingSoon();

  return (
    <div className="space-y-6">
      <FeaturePageHeader
        icon={Wand2}
        title="AI Study Planner"
        description="A personalized study schedule generated around your workload and energy levels."
      />

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today's suggested plan</CardTitle>
              <CardDescription>Sample output — real plans will adapt to your tasks and goals.</CardDescription>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => openComingSoon("AI Study Planner", { description: "Plan generation is still being trained on real study patterns.", eta: "Sprint 3" })}
            >
              <RefreshCw className="h-3.5 w-3.5" /> Regenerate
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {PLAN.map((item) => (
              <div key={item.time} className="glass flex items-center gap-3 rounded-xl p-3.5">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{item.task}</p>
                  <p className="text-xs text-muted-foreground">{item.subject}</p>
                </div>
                <Badge variant="outline">{item.time}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly workload</CardTitle>
            <CardDescription>Hours planned vs. capacity</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={WORKLOAD}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }}
                />
                <Bar dataKey="hours" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Tell the planner about your week
          </CardTitle>
          <CardDescription>This will fine-tune your AI schedule once generation goes live.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea placeholder="e.g. I have two exams next week and want more focus time in the mornings..." />
          <Button
            onClick={() =>
              openComingSoon("AI Study Planner", {
                description: "We're still training the planning model on real study patterns.",
                eta: "Sprint 3",
              })
            }
          >
            <Wand2 className="h-4 w-4" /> Generate plan
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
