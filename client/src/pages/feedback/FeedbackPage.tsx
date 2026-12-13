import { useState } from "react";
import { MessageSquareHeart, Star, Send, Lightbulb, Bug, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { advancedApi } from "@/features/advanced/api";
import { cn } from "@/lib/utils";

const CATEGORIES = [{ value: "idea", label: "Idea", icon: Lightbulb }, { value: "bug", label: "Bug", icon: Bug }, { value: "praise", label: "Praise", icon: Sparkles }];
export function FeedbackPage() {
  const [category, setCategory] = useState("idea"); const [rating, setRating] = useState(0); const [message, setMessage] = useState(""); const [sending, setSending] = useState(false);
  const submit = async () => { setSending(true); try { await advancedApi.submitFeedback({ category, rating: rating || null, message }); setMessage(""); setRating(0); toast.success("Thank you. Your feedback was submitted."); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not submit your feedback."); } finally { setSending(false); } };
  return <div className="space-y-6"><FeaturePageHeader icon={MessageSquareHeart} title="Feedback" description="Share an idea, report a problem, or tell us what is working well." /><Card className="max-w-3xl"><CardHeader><CardTitle>Share your thoughts</CardTitle><CardDescription>Your submission is stored with your account for the team to review.</CardDescription></CardHeader><CardContent className="space-y-4"><Tabs value={category} onValueChange={setCategory}><TabsList>{CATEGORIES.map((item) => <TabsTrigger key={item.value} value={item.value}><item.icon className="mr-1 h-3.5 w-3.5" />{item.label}</TabsTrigger>)}</TabsList></Tabs><div className="flex items-center gap-1" aria-label="Optional rating">{Array.from({ length: 5 }).map((_, index) => <button type="button" aria-label={`Rate ${index + 1} stars`} key={index} onClick={() => setRating(index + 1)}><Star className={cn("h-6 w-6", index < rating ? "fill-warning text-warning" : "text-muted-foreground")} /></button>)}</div><Textarea maxLength={3000} placeholder="What's working well? What could be better?" rows={5} value={message} onChange={(event) => setMessage(event.target.value)} /><p className="text-xs text-muted-foreground">{message.length}/3000 characters</p><Button disabled={sending || message.trim().length < 5} onClick={() => void submit()}><Send className="h-4 w-4" />{sending ? "Submitting…" : "Submit feedback"}</Button></CardContent></Card></div>;
}
