import { api } from "@/lib/api";

interface Envelope<T> { success: boolean; data: T }

export interface MoodEntry {
  _id: string;
  mood: number | null;
  stressLevel: number | null;
  factors: string[];
  note: string;
  semanticAnalysis?: { version: string; sentiment: string; polarity: number; confidence: string; emotions: Array<{ label: string; score: number }>; evidence: Array<{ term: string; signal: string }>; suggestion: string } | null;
  loggedAt: string;
}

export interface CourseVideoResult {
  mode: "videos" | "search";
  course: { id: string; name: string };
  query: string;
  searchUrl: string;
  message?: string;
  videos: Array<{ id: string; title: string; channel: string; description: string; thumbnail: string; url: string }>;
}

export interface StudyPlan {
  _id: string;
  summary: string;
  availableHours: number;
  prioritySubjects: string[];
  blocks: Array<{ _id: string; date: string; startTime: string; endTime: string; taskTitle: string; subject: string; minutes: number; locked: boolean }>;
}

export const advancedApi = {
  async chat(messages: Array<{ role: "user" | "assistant"; content: string }>) {
    const { data } = await api.post<Envelope<{ message: string }>>("/ai/chat", { messages });
    return data.data.message;
  },
  async chatHistory() {
    const { data } = await api.get<Envelope<{ messages: Array<{ role: "user" | "assistant"; content: string; createdAt: string }> }>>("/ai/chat/history");
    return data.data.messages;
  },
  async latestPlan() {
    const { data } = await api.get<Envelope<{ plan: StudyPlan | null }>>("/ai/plan/latest");
    return data.data.plan;
  },
  async generatePlan(input: { availableHours: number; prioritySubjects: string[]; notes: string }) {
    const { data } = await api.post<Envelope<{ plan: StudyPlan }>>("/ai/plan", input);
    return data.data.plan;
  },
  async updatePlanBlock(planId: string, blockId: string, input: Record<string, unknown>) {
    const { data } = await api.patch<Envelope<{ plan: StudyPlan }>>(`/ai/plan/${planId}/blocks/${blockId}`, input);
    return data.data.plan;
  },
  async checkIn(input: { mood?: number; stressLevel?: number; factors?: string[]; note?: string }) {
    const { data } = await api.post<Envelope<{ entry: MoodEntry; stressScore: number; stressLevel: string }>>("/wellness/checkin", input);
    return data.data;
  },
  async moodHistory(days = 30) {
    const { data } = await api.get<Envelope<{ entries: MoodEntry[] }>>("/wellness/history", { params: { days } });
    return data.data.entries;
  },
  async wellnessInsights() {
    const { data } = await api.get<Envelope<Record<string, unknown>>>("/wellness/insights");
    return data.data;
  },
  async logReset(input: { strategy: "breathing" | "brain-dump" | "task-shrink"; beforeStress: number; afterStress: number; durationSeconds: number; semanticTheme: string }) {
    const { data } = await api.post<Envelope<{ reset: { _id: string; strategy: string; beforeStress: number; afterStress: number; durationSeconds: number; createdAt: string } }>>("/wellness/resets", input);
    return data.data.reset;
  },
  async resetHistory() {
    const { data } = await api.get<Envelope<{ resets: Array<{ _id: string; strategy: string; beforeStress: number; afterStress: number; durationSeconds: number; semanticTheme: string; createdAt: string }> }>>("/wellness/resets");
    return data.data.resets;
  },
  async courseVideos(courseId: string) {
    const { data } = await api.get<Envelope<CourseVideoResult>>("/ai/course-videos", { params: { courseId } });
    return data.data;
  },
  async wellnessRecommendations(generate = false) {
    const { data } = await (generate
      ? api.post<Envelope<Record<string, unknown>>>("/ai/wellness/recommendations", { generate: true })
      : api.get<Envelope<Record<string, unknown>>>("/ai/wellness/recommendations"));
    return data.data;
  },
  async rateWellness(id: string, helpful: boolean) {
    const { data } = await api.patch<Envelope<{ recommendation: unknown }>>(`/ai/wellness/recommendations/${id}`, { helpful });
    return data.data.recommendation;
  },
  async studyRecommendations() {
    const { data } = await api.post<Envelope<{ recommendations: Array<{ title: string; subject: string; reason: string; minutes: number }> }>>("/ai/study-recommendations");
    return data.data.recommendations;
  },
  async focusSummary() {
    const { data } = await api.get<Envelope<{ todayMinutes: number; todaySessions: number; recentSessions: Array<{ _id: string; taskTitle: string; subject: string; minutes: number; completedAt: string }> }>>("/productivity/focus");
    return data.data;
  },
  async myTasks() {
    const { data } = await api.get<Envelope<{ tasks: Array<{ _id: string; title: string; status: string; dueDate: string | null }> }>>("/tasks");
    return data.data.tasks;
  },
  async logFocus(input: { minutes: number; cycles: number; taskId?: string }) {
    const { data } = await api.post<Envelope<{ session: unknown }>>("/productivity/focus", input);
    return data.data.session;
  },
  async analytics() {
    const { data } = await api.get<Envelope<Record<string, unknown>>>("/productivity/analytics");
    return data.data;
  },
  async reports() {
    const { data } = await api.get<Envelope<{ reports: Array<Record<string, unknown>> }>>("/productivity/reports");
    return data.data.reports;
  },
  async generateReport() {
    const { data } = await api.post<Envelope<{ report: Record<string, unknown> }>>("/productivity/reports/generate", {});
    return data.data.report;
  },
  async submitFeedback(input: { category: string; rating: number | null; message: string }) {
    const { data } = await api.post<Envelope<{ feedback: unknown }>>("/feedback", input);
    return data.data.feedback;
  },
};
