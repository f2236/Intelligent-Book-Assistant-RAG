import { HeartPulse, Wind, Moon, Users, BookOpenCheck, ArrowRight } from "lucide-react";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useComingSoon } from "@/store/comingSoonStore";

const PILLARS = [
  { icon: Moon, label: "Sleep", score: 72 },
  { icon: Wind, label: "Calm", score: 58 },
  { icon: Users, label: "Social", score: 81 },
  { icon: HeartPulse, label: "Energy", score: 64 },
];

const EXERCISES = [
  { title: "4-7-8 breathing", duration: "3 min", tag: "Calm" },
  { title: "Body scan reset", duration: "8 min", tag: "Focus" },
  { title: "Gratitude journal prompt", duration: "5 min", tag: "Mindset" },
];

export function AIWellnessPage() {
  const openComingSoon = useComingSoon();

  return (
    <div className="space-y-6">
      <FeaturePageHeader
        icon={HeartPulse}
        title="AI Wellness"
        description="A holistic view of your wellbeing, built from mood, stress, and habits."
      />

      <Card className="overflow-hidden">
        <CardContent className="grid gap-6 pt-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-sm text-muted-foreground">Overall wellness score</p>
            <p className="mt-1 text-4xl font-bold text-gradient">71 / 100</p>
            <p className="mt-2 text-sm text-muted-foreground">Trending up 4 points from last week</p>
          </div>
          <Button onClick={() => openComingSoon("AI Wellness", { description: "Full wellness insights are still being calibrated.", eta: "Sprint 3" })}>
            View full report <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((p) => (
          <Card key={p.label}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <p.icon className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold">{p.score}%</span>
              </div>
              <p className="mt-3 text-sm font-medium">{p.label}</p>
              <Progress value={p.score} className="mt-2" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4 text-primary" /> Suggested exercises
          </CardTitle>
          <CardDescription>Short resets picked for your current stress level.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {EXERCISES.map((ex) => (
            <button
              key={ex.title}
              onClick={() => openComingSoon("AI Wellness", { description: "Guided exercises are coming with the wellness suite.", eta: "Sprint 3" })}
              className="glass rounded-xl p-4 text-left transition-transform hover:-translate-y-1"
            >
              <p className="text-sm font-medium">{ex.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {ex.duration} · {ex.tag}
              </p>
            </button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
