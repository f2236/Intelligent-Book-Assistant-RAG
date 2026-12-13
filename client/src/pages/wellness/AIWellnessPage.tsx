import { useEffect, useState } from "react";
import { HeartPulse, Sparkles, ThumbsUp, ThumbsDown } from "lucide-react";
import toast from "react-hot-toast";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { advancedApi } from "@/features/advanced/api";

type Insight = { stressScore: number; stressLevel: string; averageMood: number | null; overdueTasks: number; recentFocusMinutes: number; lowMoodStreak: number };
type Recommendation = { _id: string; title: string; message: string; actions: string[]; helpful?: boolean | null };
export function AIWellnessPage() {
  const [insight, setInsight] = useState<Insight | null>(null); const [recommendation, setRecommendation] = useState<Recommendation | null>(null); const [loading, setLoading] = useState(true); const [generating, setGenerating] = useState(false);
  const refresh = async () => { const [summary, history] = await Promise.all([advancedApi.wellnessInsights(), advancedApi.wellnessRecommendations()]); setInsight(summary as unknown as Insight); const data = history as { recommendations?: Recommendation[]; recommendation?: Recommendation }; setRecommendation(data.recommendation || data.recommendations?.[0] || null); };
  useEffect(() => { refresh().catch(() => toast.error("Could not load wellness insights.")).finally(() => setLoading(false)); }, []);
  const generate = async () => { setGenerating(true); try { const result = await advancedApi.wellnessRecommendations(true) as { recommendation: Recommendation }; setRecommendation(result.recommendation); toast.success("Your personalized guidance is ready."); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not generate guidance."); } finally { setGenerating(false); } };
  const rate = async (helpful: boolean) => { if (!recommendation) return; try { const saved = await advancedApi.rateWellness(recommendation._id, helpful) as Recommendation; setRecommendation(saved); toast.success("Thanks for your feedback."); } catch { toast.error("Could not save feedback."); } };
  const score = insight ? Math.max(0, Math.min(100, Math.round(((insight.averageMood ?? 2.5) * 20) * 0.45 + (100 - insight.stressScore) * 0.4 + Math.max(0, 100 - insight.overdueTasks * 12) * 0.15))) : 0;
  return <div className="space-y-6"><FeaturePageHeader icon={HeartPulse} title="AI Wellness" description="Supportive, practical guidance based on your check-ins and study workload." />
    <Card><CardContent className="grid gap-6 pt-6 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-sm text-muted-foreground">Wellness indicator</p><p className="mt-1 text-4xl font-bold text-gradient">{loading ? "—" : `${score} / 100`}</p><Progress value={score} className="mt-3 max-w-md" /><p className="mt-2 text-sm text-muted-foreground">Stress signal: {insight?.stressLevel || "No check-in yet"} · overdue tasks: {insight?.overdueTasks ?? "—"}</p></div><Button disabled={generating || loading} onClick={() => void generate()}><Sparkles className="h-4 w-4" />{generating ? "Preparing…" : "Get personalized guidance"}</Button></CardContent></Card>
    <Card><CardHeader><CardTitle>{recommendation?.title || "Your guidance"}</CardTitle><CardDescription>Non-clinical suggestions based on your recent activity. You choose what feels useful.</CardDescription></CardHeader><CardContent className="space-y-4">{recommendation ? <><p className="whitespace-pre-wrap text-sm leading-6">{recommendation.message}</p>{recommendation.actions?.length > 0 && <ul className="list-disc space-y-2 pl-5 text-sm">{recommendation.actions.map((action, index) => <li key={`${index}-${action}`}>{action}</li>)}</ul>}<div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => void rate(true)}><ThumbsUp className="h-4 w-4" /> Helpful</Button><Button variant="outline" size="sm" onClick={() => void rate(false)}><ThumbsDown className="h-4 w-4" /> Not helpful</Button></div></> : <p className="text-sm text-muted-foreground">Generate guidance after adding a mood or stress check-in.</p>}</CardContent></Card>
  </div>;
}
