import { useEffect, useMemo, useState } from "react";
import { Wand2, Sparkles, Clock, RefreshCw, CalendarDays, Save } from "lucide-react";
import toast from "react-hot-toast";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { advancedApi, type StudyPlan } from "@/features/advanced/api";
import { listTasks } from "@/features/tasks/api";
import type { Task } from "@/types";

export function AIPlannerPage() {
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [availableHours, setAvailableHours] = useState(3);
  const [prioritySubjects, setPrioritySubjects] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [savingBlock, setSavingBlock] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([advancedApi.latestPlan(), listTasks()]).then(([latest, taskList]) => {
      if (!mounted) return;
      setPlan(latest);
      setTasks(taskList);
      if (latest) {
        setAvailableHours(latest.availableHours);
        setPrioritySubjects(latest.prioritySubjects?.join(", ") || "");
      }
    }).catch(() => toast.error("Could not load your planning data.")).finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const subjects = useMemo(() => [...new Set(tasks.map((task) => task.subject).filter(Boolean))], [tasks]);
  const workload = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    const day = date.toDateString();
    return { day: date.toLocaleDateString(undefined, { weekday: "short" }), minutes: plan?.blocks.filter((block) => new Date(block.date).toDateString() === day).reduce((sum, block) => sum + block.minutes, 0) || 0 };
  }), [plan]);

  const generate = async () => {
    setGenerating(true);
    try {
      const next = await advancedApi.generatePlan({ availableHours, prioritySubjects: prioritySubjects.split(",").map((item) => item.trim()).filter(Boolean), notes });
      setPlan(next);
      toast.success("Your study plan is ready");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not generate the study plan.");
    } finally { setGenerating(false); }
  };

  const updateBlock = async (blockId: string, field: "date" | "startTime", value: string) => {
    if (!plan) return;
    setSavingBlock(blockId);
    try {
      const next = await advancedApi.updatePlanBlock(plan._id, blockId, { [field]: value, locked: true });
      setPlan(next);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update that block.");
    } finally { setSavingBlock(null); }
  };

  return (
    <div className="space-y-6">
      <FeaturePageHeader icon={Wand2} title="AI Study Planner" description="Turn your open tasks and deadlines into an adjustable weekly study plan." />
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" />Plan your week</CardTitle><CardDescription>Tasks are scheduled ahead of their deadlines, with higher-priority and selected subjects placed first.</CardDescription></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[150px_1fr]">
          <div className="space-y-2"><Label htmlFor="daily-hours">Hours available daily</Label><Input id="daily-hours" type="number" min={1} max={12} value={availableHours} onChange={(event) => setAvailableHours(Number(event.target.value))} /></div>
          <div className="space-y-2"><Label htmlFor="priority-subjects">Priority subjects</Label><Input id="priority-subjects" list="subjects" placeholder="e.g. Data Structures, Research" value={prioritySubjects} onChange={(event) => setPrioritySubjects(event.target.value)} /><datalist id="subjects">{subjects.map((subject) => <option key={subject} value={subject} />)}</datalist></div>
          <div className="space-y-2 md:col-span-2"><Label htmlFor="planner-notes">Anything else to account for?</Label><Textarea id="planner-notes" maxLength={1000} placeholder="Add availability or study preferences for this week…" value={notes} onChange={(event) => setNotes(event.target.value)} /></div>
          <div className="md:col-span-2"><Button disabled={generating || loading} onClick={() => void generate()}><Wand2 className="h-4 w-4" />{generating ? "Building your plan…" : plan ? "Regenerate plan" : "Generate my plan"}</Button></div>
        </CardContent>
      </Card>

      {plan && <>
        <Card><CardHeader><CardTitle className="flex items-center justify-between gap-3">This week <Button variant="outline" size="sm" disabled={generating} onClick={() => void generate()}><RefreshCw className="h-4 w-4" /> Refresh</Button></CardTitle><CardDescription>{plan.summary}</CardDescription></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{workload.map((day) => <div key={day.day} className="rounded-xl glass p-4"><p className="text-sm font-medium">{day.day}</p><p className="mt-2 text-xl font-semibold">{(day.minutes / 60).toFixed(1)}h</p><div className="mt-2 h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.min(100, day.minutes / (availableHours * 60) * 100)}%` }} /></div></div>)}</CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />Study blocks</CardTitle><CardDescription>Adjust dates or start times to fit your week. Edited blocks stay pinned when you regenerate.</CardDescription></CardHeader>
          <CardContent className="space-y-3">{loading ? <p className="text-sm text-muted-foreground">Loading plan…</p> : plan.blocks.length === 0 ? <p className="text-sm text-muted-foreground">No open tasks with upcoming deadlines to schedule. Add a task to get started.</p> : plan.blocks.map((block) => <div key={block._id} className="grid gap-3 rounded-xl glass p-4 sm:grid-cols-[1fr_140px_110px] sm:items-center"><div className="flex min-w-0 items-start gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary"><Clock className="h-4 w-4" /></span><div className="min-w-0"><p className="truncate text-sm font-medium">{block.taskTitle}</p><p className="text-xs text-muted-foreground">{block.subject} · {block.minutes} min</p></div><Badge variant="outline" className="ml-auto">{block.locked ? "Pinned" : "Suggested"}</Badge></div><Input aria-label="Block date" type="date" value={new Date(block.date).toISOString().slice(0, 10)} onChange={(event) => void updateBlock(block._id, "date", event.target.value)} /><div className="flex items-center gap-2"><Input aria-label="Start time" type="time" value={block.startTime} onChange={(event) => void updateBlock(block._id, "startTime", event.target.value)} />{savingBlock === block._id && <Save className="h-4 w-4 animate-pulse text-primary" />}</div></div>)}</CardContent>
        </Card>
      </>}
    </div>
  );
}
