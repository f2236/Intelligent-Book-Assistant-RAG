import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { MessageCircle, Send, Sparkles, Bot, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { advancedApi } from "@/features/advanced/api";
import { cn } from "@/lib/utils";

type ChatMessage = { role: "user" | "assistant"; content: string };
const PROMPTS = ["What should I focus on this week?", "Help me break a task into steps", "Suggest a short study break"];

export function ChatbotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hi, I’m your NeuroNest study assistant. I can help you plan around your tasks, find a study strategy, or think through a busy week." },
  ]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    advancedApi.chatHistory().then((history) => {
      if (history.length) setMessages(history);
    }).catch(() => {});
  }, []);

  const sendMessage = async (text = draft) => {
    const content = text.trim();
    if (!content || sending) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setDraft("");
    setSending(true);
    try {
      const answer = await advancedApi.chat(next);
      setMessages((current) => [...current, { role: "assistant", content: answer }]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The assistant could not reply. Try again.");
      setMessages((current) => [...current, { role: "assistant", content: "I couldn’t reach the assistant just now. Your message is still here; please try again." }]);
    } finally {
      setSending(false);
      requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }));
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  return (
    <div className="space-y-6">
      <FeaturePageHeader icon={MessageCircle} title="AI Study Assistant" description="Personalized study and time-management guidance based on your tasks, goals, and recent check-ins." />
      <Card className="mx-auto flex h-[min(72vh,720px)] min-h-[500px] max-w-4xl flex-col overflow-hidden">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-7" aria-live="polite">
          {messages.map((message, index) => (
            <div key={`${index}-${message.role}`} className={cn("flex gap-3", message.role === "user" && "flex-row-reverse")}>
              <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full", message.role === "assistant" ? "bg-primary/15 text-primary" : "bg-secondary text-secondary-foreground")}>
                {message.role === "assistant" ? <Bot className="h-4 w-4" /> : <UserRound className="h-4 w-4" />}
              </span>
              <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 sm:max-w-[75%]", message.role === "user" ? "bg-gradient-brand text-primary-foreground" : "glass")}>
                {message.content}
              </div>
            </div>
          ))}
          {sending && <div className="ml-12 rounded-2xl glass px-4 py-3 text-sm text-muted-foreground">Thinking through your context…</div>}
        </div>
        <CardContent className="border-t p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap gap-2">
            {PROMPTS.map((prompt) => (
              <button key={prompt} type="button" disabled={sending} onClick={() => void sendMessage(prompt)} className="flex items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs hover:bg-muted/50 disabled:opacity-50">
                <Sparkles className="h-3 w-3 text-primary" /> {prompt}
              </button>
            ))}
          </div>
          <div className="flex items-end gap-2">
            <Textarea rows={2} maxLength={3000} placeholder="Ask about your tasks, study strategy, or workload…" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={onKeyDown} />
            <Button size="icon" aria-label="Send message" disabled={!draft.trim() || sending} onClick={() => void sendMessage()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">Supportive study guidance, not medical or mental-health diagnosis.</p>
        </CardContent>
      </Card>
    </div>
  );
}
