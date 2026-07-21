import { motion } from "framer-motion";
import {
  CheckSquare,
  CalendarDays,
  Target,
  Bell,
  GraduationCap,
  Wand2,
  Smile,
  Activity,
  MessageCircle,
  BookOpen,
  Timer,
  BarChart3,
} from "lucide-react";
import { Aurora } from "@/components/shared/Aurora";
import { Reveal } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";

const LIVE_FEATURES = [
  { icon: CheckSquare, title: "Task Management", body: "Create, edit, prioritize, filter, and search tasks by subject, priority, and deadline." },
  { icon: CalendarDays, title: "Calendar View", body: "See every deadline laid out across the month at a glance." },
  { icon: Target, title: "Goal Tracking", body: "Break big goals into milestones and track progress over time." },
  { icon: Bell, title: "Notifications", body: "Stay on top of due dates, completions, and Classroom syncs." },
  { icon: GraduationCap, title: "Google Classroom", body: "Connect your account and auto-import courses and coursework as tasks." },
];

const UPCOMING_FEATURES = [
  { icon: Wand2, title: "AI Study Planner" },
  { icon: Smile, title: "Mood Tracker" },
  { icon: Activity, title: "Stress Tracker" },
  { icon: MessageCircle, title: "AI Chatbot" },
  { icon: BookOpen, title: "Study Recommendations" },
  { icon: Timer, title: "Pomodoro Timer" },
  { icon: BarChart3, title: "Analytics & Reports" },
];

export function FeaturesPage() {
  return (
    <div>
      <section className="relative overflow-hidden px-4 py-24 text-center sm:px-6 lg:px-8">
        <Aurora />
        <Reveal>
          <h1 className="font-serif text-5xl font-medium tracking-tight sm:text-6xl">
            A workspace that grows with the semester
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Everything below marked <span className="font-medium text-foreground">live</span> works end-to-end today.
            Everything marked <span className="font-medium text-foreground">coming soon</span> already has a
            finished interface you can preview.
          </p>
        </Reveal>
      </section>

      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-6 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Live &amp; fully functional
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {LIVE_FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}
              >
                <TiltCard maxTilt={5}>
                  <Card className="h-full">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-brand shadow-lg shadow-primary/25">
                          <f.icon className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <StatusBadge status="in-progress" className="bg-success/15 text-success" />
                      </div>
                      <h3 className="mt-4 font-serif text-lg font-medium">{f.title}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
                    </CardContent>
                  </Card>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-6 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            In active development
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {UPCOMING_FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: (i % 4) * 0.06 }}
                className="glass flex flex-col items-center gap-3 rounded-2xl p-6 text-center"
              >
                <f.icon className="h-6 w-6 text-primary" />
                <p className="text-sm font-medium">{f.title}</p>
                <StatusBadge status="coming-soon" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
