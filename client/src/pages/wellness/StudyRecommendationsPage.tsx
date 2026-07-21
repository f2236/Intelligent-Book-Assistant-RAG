import { BookOpen, Clock, Star, Sparkles } from "lucide-react";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useComingSoon } from "@/store/comingSoonStore";

const RECOMMENDATIONS = [
  { title: "Active recall techniques for STEM courses", subject: "Data Structures", minutes: 12, rating: 4.8 },
  { title: "How to structure a research proposal", subject: "Research Methods", minutes: 9, rating: 4.6 },
  { title: "Spaced repetition, explained simply", subject: "Linear Algebra", minutes: 7, rating: 4.9 },
  { title: "Beating procrastination before deadlines", subject: "Study Skills", minutes: 6, rating: 4.7 },
];

export function StudyRecommendationsPage() {
  const openComingSoon = useComingSoon();

  return (
    <div className="space-y-6">
      <FeaturePageHeader
        icon={BookOpen}
        title="Study Recommendations"
        description="Resources matched to your current courses and upcoming deadlines."
      />

      <Card className="glass-strong">
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <Sparkles className="h-8 w-8 text-primary" />
          <p className="font-medium">Personalized picks, tuned to your workload</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Once live, recommendations will update automatically based on your tasks, goals, and Classroom courses.
          </p>
          <Button
            onClick={() => openComingSoon("Study Recommendations", { description: "Personalized matching is still in development.", eta: "Sprint 3" })}
          >
            Get personalized picks
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        {RECOMMENDATIONS.map((rec) => (
          <Card key={rec.title} className="transition-transform hover:-translate-y-1">
            <CardContent className="pt-6">
              <Badge variant="outline">{rec.subject}</Badge>
              <h3 className="mt-3 font-semibold">{rec.title}</h3>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {rec.minutes} min read
                </span>
                <span className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-warning text-warning" /> {rec.rating}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
