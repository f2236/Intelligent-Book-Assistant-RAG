import { useEffect, useState } from "react";
import { BookOpen, Clock, ExternalLink, PlayCircle, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { FeaturePageHeader } from "@/components/shared/FeaturePageHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { advancedApi, type CourseVideoResult } from "@/features/advanced/api";
import { listClassroomCourses } from "@/features/classroom/api";
import type { Course } from "@/types";

type Recommendation = { title: string; subject: string; reason: string; minutes: number };
export function StudyRecommendationsPage() {
  const [items, setItems] = useState<Recommendation[]>([]); const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]); const [courseId, setCourseId] = useState(""); const [videos, setVideos] = useState<CourseVideoResult | null>(null); const [videoLoading, setVideoLoading] = useState(false);
  useEffect(() => { listClassroomCourses().then((rows) => { setCourses(rows); if (rows[0]) setCourseId(rows[0]._id); }).catch(() => setCourses([])); }, []);
  useEffect(() => { if (!courseId) { setVideos(null); return; } setVideoLoading(true); advancedApi.courseVideos(courseId).then(setVideos).catch((error) => toast.error(error instanceof Error ? error.message : "Could not find course videos.")).finally(() => setVideoLoading(false)); }, [courseId]);
  const generate = async () => { setLoading(true); try { setItems(await advancedApi.studyRecommendations()); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not create recommendations."); } finally { setLoading(false); } };
  return <div className="space-y-6"><FeaturePageHeader icon={BookOpen} title="Study Recommendations" description="Course-matched learning videos plus practical strategies shaped by your workload." />
    <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card"><CardHeader><CardTitle className="flex items-center gap-2"><PlayCircle className="h-5 w-5 text-primary" /> Your Classroom → Video Learning Path</CardTitle><CardDescription>Pick a synced course. We use its title and Classroom assignment topics to build a focused YouTube recommendation query.</CardDescription></CardHeader><CardContent className="space-y-4">
      {courses.length ? <><Select value={courseId} onValueChange={setCourseId}><SelectTrigger aria-label="Choose a course"><SelectValue placeholder="Choose a course" /></SelectTrigger><SelectContent>{courses.map((course) => <SelectItem key={course._id} value={course._id}>{course.name}{course.section ? ` · ${course.section}` : ""}</SelectItem>)}</SelectContent></Select>
      {videoLoading ? <p className="py-5 text-sm text-muted-foreground">Finding videos for this course…</p> : videos && <><div className="flex flex-wrap items-center gap-2"><Badge variant="secondary">{videos.course.name}</Badge><span className="text-xs text-muted-foreground">Topic: {videos.query}</span></div>{videos.message && <p className="text-sm text-muted-foreground">{videos.message}</p>}{videos.videos.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{videos.videos.map((video) => <a href={video.url} target="_blank" rel="noreferrer" key={video.id} className="group overflow-hidden rounded-2xl border bg-background/70 transition hover:-translate-y-1 hover:border-primary/40"><img src={video.thumbnail} alt="" className="aspect-video w-full object-cover" loading="lazy" /><div className="p-4"><p className="line-clamp-2 font-medium group-hover:text-primary">{video.title}</p><p className="mt-2 text-xs text-muted-foreground">{video.channel}</p></div></a>)}</div> : <Button variant="outline" asChild><a href={videos.searchUrl} target="_blank" rel="noreferrer">Open focused YouTube results <ExternalLink className="ml-2 h-4 w-4" /></a></Button>}</>}
      </> : <div className="rounded-xl border border-dashed p-5 text-sm text-muted-foreground">Connect and sync Google Classroom to unlock course-specific videos. Recommendations still work without Classroom.</div>}
    </CardContent></Card>
    <Card className="glass-strong"><CardContent className="flex flex-col items-center gap-3 py-8 text-center"><Sparkles className="h-8 w-8 text-primary" /><p className="font-medium">Personalized picks for your workload</p><p className="max-w-md text-sm text-muted-foreground">Practical strategies use your tasks, goals, and focus history.</p><Button disabled={loading} onClick={() => void generate()}>{loading ? "Finding strategies…" : "Get personalized picks"}</Button></CardContent></Card>
    <div className="grid gap-4 sm:grid-cols-2">{items.map((item, index) => <Card key={`${item.title}-${index}`}><CardContent className="pt-6"><Badge variant="outline">{item.subject}</Badge><h3 className="mt-3 font-semibold">{item.title}</h3><p className="mt-2 text-sm text-muted-foreground">{item.reason}</p><p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3 w-3" />{item.minutes} minutes</p></CardContent></Card>)}</div>{!items.length && <p className="text-center text-sm text-muted-foreground">Generate recommendations to get started.</p>}</div>;
}
