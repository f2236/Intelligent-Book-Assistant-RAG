import { BarChart3, Download, TrendingUp, CheckCircle2, Clock3 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/StatCard";
import { useComingSoon } from "@/store/comingSoonStore";

const TREND = [
  { week: "W1", completed: 12 },
  { week: "W2", completed: 18 },
  { week: "W3", completed: 15 },
  { week: "W4", completed: 24 },
  { week: "W5", completed: 21 },
  { week: "W6", completed: 29 },
];

const SUBJECT_SPLIT = [
  { name: "Data Structures", value: 32 },
  { name: "Linear Algebra", value: 21 },
  { name: "Research Methods", value: 18 },
  { name: "Statistics", value: 14 },
  { name: "Other", value: 15 },
];

const COLORS = ["var(--color-primary)", "var(--color-secondary)", "var(--color-accent)", "var(--color-success)", "var(--color-muted-foreground)"];

export function AnalyticsPage() {
  const openComingSoon = useComingSoon();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <FeaturePageHeader icon={BarChart3} title="Analytics" description="Turn scattered tasks into a clear picture of your semester." />
        <Button
          variant="outline"
          onClick={() => openComingSoon("Analytics Export", { description: "Exporting reports is still in development.", eta: "Sprint 4" })}
        >
          <Download className="h-4 w-4" /> Export
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={CheckCircle2} label="Tasks completed" value="119" accent="success" hint="Last 6 weeks" />
        <StatCard icon={TrendingUp} label="Completion rate" value="82%" accent="primary" />
        <StatCard icon={Clock3} label="Avg. focus time" value="3.4h/day" accent="secondary" />
        <StatCard icon={BarChart3} label="Best week" value="Week 6" accent="accent" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Completion trend</CardTitle>
            <CardDescription>Tasks completed per week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="week" stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                <Line type="monotone" dataKey="completed" stroke="var(--color-primary)" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By subject</CardTitle>
            <CardDescription>Where your effort is going</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={SUBJECT_SPLIT} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {SUBJECT_SPLIT.map((entry, i) => (
                    <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend verticalAlign="bottom" height={40} wrapperStyle={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
