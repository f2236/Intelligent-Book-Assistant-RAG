import { useState } from "react";
import { MessageCircle, Send, Sparkles } from "lucide-react";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useComingSoon } from "@/store/comingSoonStore";
import { cn } from "@/lib/utils";

const SEED_MESSAGES = [
  { from: "bot", text: "Hey! I'm the NeuroNest AI assistant. Once I'm live, I can help you plan your week, summarize readings, and check in on how you're doing." },
  { from: "user", text: "Can you help me prioritize my tasks for this week?" },
  { from: "bot", text: "Soon! For now, head to the Tasks page — full prioritization by due date and priority is already live there." },
];

const PROMPTS = ["Summarize my week", "Suggest a study break activity", "What's due soon?"];

export function ChatbotPage() {
  const [draft, setDraft] = useState("");
  const openComingSoon = useComingSoon();

  const handleSend = () => {
    if (!draft.trim()) return;
    openComingSoon("AI Chatbot", { description: "The assistant is still learning — conversations aren't live yet.", eta: "Sprint 3" });
    setDraft("");
  };

  return (
    <div className="space-y-6">
      <FeaturePageHeader
        icon={MessageCircle}
        title="AI Chatbot"
        description="Your study assistant for quick answers, summaries, and check-ins."
      />

      <Card className="flex h-[520px] flex-col">
        <CardContent className="flex-1 space-y-4 overflow-y-auto pt-6">
          {SEED_MESSAGES.map((m, i) => (
            <div key={i} className={cn("flex", m.from === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm",
                  m.from === "user" ? "bg-gradient-brand text-primary-foreground" : "glass"
                )}
              >
                {m.text}
              </div>
            </div>
          ))}
        </CardContent>

        <div className="border-t p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => setDraft(p)}
                className="flex items-center gap-1 rounded-full glass px-3 py-1.5 text-xs hover:bg-muted/50"
              >
                <Sparkles className="h-3 w-3 text-primary" /> {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Ask NeuroNest AI..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <Button size="icon" onClick={handleSend}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
