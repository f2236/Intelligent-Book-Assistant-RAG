import { useState } from "react";
import { Activity, AlertTriangle } from "lucide-react";
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useComingSoon } from "@/store/comingSoonStore";

const FACTORS = ["Upcoming exams", "Assignment deadlines", "Sleep quality", "Social life", "Financial stress", "Extracurriculars"];

export function StressTrackerPage() {
  const [level, setLevel] = useState(45);
  const [checked, setChecked] = useState<string[]>([]);
  const openComingSoon = useComingSoon();

  const gaugeData = [{ name: "stress", value: level, fill: "var(--color-primary)" }];

  return (
    <div className="space-y-6">
      <FeaturePageHeader
        icon={Activity}
        title="Stress Tracker"
        description="Check in on your stress levels and the factors driving them."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Current stress level</CardTitle>
            <CardDescription>Drag to log — sample gauge, not yet saved.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <ResponsiveContainer width="100%" height={200}>
              <RadialBarChart innerRadius="70%" outerRadius="100%" data={gaugeData} startAngle={180} endAngle={0}>
                <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                <RadialBar dataKey="value" background={{ fill: "var(--color-muted)" }} cornerRadius={12} />
              </RadialBarChart>
            </ResponsiveContainer>
            <p className="-mt-16 text-3xl font-bold text-gradient">{level}</p>
            <p className="text-xs text-muted-foreground">out of 100</p>
            <input
              type="range"
              min={0}
              max={100}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              className="mt-8 w-full accent-primary"
            />
            <Button
              className="mt-6 w-full"
              onClick={() => openComingSoon("Stress Tracker", { description: "Stress history and insights are still in development.", eta: "Sprint 3" })}
            >
              Log stress level
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" /> What's contributing?
            </CardTitle>
            <CardDescription>Select all that apply</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {FACTORS.map((factor) => (
              <label key={factor} className="flex items-center gap-3 rounded-xl glass p-3">
                <Checkbox
                  checked={checked.includes(factor)}
                  onCheckedChange={(v) =>
                    setChecked((prev) => (v ? [...prev, factor] : prev.filter((f) => f !== factor)))
                  }
                />
                <span className="text-sm">{factor}</span>
              </label>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
