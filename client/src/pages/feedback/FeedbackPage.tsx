import { useState } from "react";
import { MessageSquareHeart, Star, Send, Lightbulb, Bug, Sparkles } from "lucide-react";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useComingSoon } from "@/store/comingSoonStore";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { value: "idea", label: "Idea", icon: Lightbulb },
  { value: "bug", label: "Bug", icon: Bug },
  { value: "praise", label: "Praise", icon: Sparkles },
];

const ROADMAP_VOTES = [
  { title: "Dark mode scheduling", votes: 128 },
  { title: "Shared study groups", votes: 96 },
  { title: "Offline mode", votes: 74 },
];

export function FeedbackPage() {
  const [category, setCategory] = useState("idea");
  const [rating, setRating] = useState(0);
  const openComingSoon = useComingSoon();

  return (
    <div className="space-y-6">
      <FeaturePageHeader icon={MessageSquareHeart} title="Feedback" description="Help shape what NeuroNest builds next." />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Share your thoughts</CardTitle>
            <CardDescription>Submissions will route to the team once this goes live.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={category} onValueChange={setCategory}>
              <TabsList>
                {CATEGORIES.map((c) => (
                  <TabsTrigger key={c.value} value={c.value}>
                    <c.icon className="mr-1 h-3.5 w-3.5" /> {c.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <button key={i} onClick={() => setRating(i + 1)}>
                  <Star className={cn("h-6 w-6", i < rating ? "fill-warning text-warning" : "text-muted-foreground")} />
                </button>
              ))}
            </div>

            <Textarea placeholder="What's working well? What could be better?" rows={5} />

            <Button
              onClick={() => openComingSoon("Feedback", { description: "Feedback submissions aren't wired up yet.", eta: "Sprint 4" })}
            >
              <Send className="h-4 w-4" /> Submit feedback
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Roadmap votes</CardTitle>
            <CardDescription>What other students are asking for</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {ROADMAP_VOTES.map((item) => (
              <button
                key={item.title}
                onClick={() => openComingSoon("Roadmap voting", { description: "Voting isn't live yet.", eta: "Sprint 4" })}
                className="flex w-full items-center justify-between rounded-xl glass p-3.5 text-left hover:bg-muted/40"
              >
                <span className="text-sm font-medium">{item.title}</span>
                <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary">
                  {item.votes} votes
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
