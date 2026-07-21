import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckSquare,
  GraduationCap,
  Target,
  Sparkles,
  BarChart3,
  ShieldCheck,
  Smile,
  Timer,
  Quote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Aurora } from "@/components/shared/Aurora";
import { AnimatedHeadline } from "@/components/shared/AnimatedHeadline";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { CountUp } from "@/components/shared/CountUp";
import { Marquee } from "@/components/shared/Marquee";
import { StatusBadge } from "@/components/shared/StatusBadge";

const FEATURES = [
  {
    icon: CheckSquare,
    title: "Task & Deadline Management",
    description: "Create, prioritize, and track tasks with subjects, due dates, and smart filters.",
    status: "live" as const,
  },
  {
    icon: GraduationCap,
    title: "Google Classroom Sync",
    description: "Auto-import courses and assignments straight from Google Classroom.",
    status: "live" as const,
  },
  {
    icon: Target,
    title: "Goal Tracking",
    description: "Set academic goals with milestones and watch your progress compound.",
    status: "live" as const,
  },
  {
    icon: Sparkles,
    title: "AI Study Planner",
    description: "A personalized study schedule generated around your workload and energy.",
    status: "soon" as const,
  },
  {
    icon: Smile,
    title: "Mood & Stress Tracking",
    description: "Log how you're feeling and spot patterns before burnout hits.",
    status: "soon" as const,
  },
  {
    icon: Timer,
    title: "Pomodoro & Analytics",
    description: "Focus sessions and weekly reports that turn effort into insight.",
    status: "soon" as const,
  },
];

const MAJORS = [
  "Computer Science", "Engineering", "Medicine", "Business", "Design",
  "Psychology", "Law", "Architecture", "Data Science", "Literature",
];

const STATS = [
  { label: "Assignments synced automatically", value: 100, suffix: "%" },
  { label: "Setup time to first task", value: 2, suffix: " min", prefix: "< " },
  { label: "Dashboard load time", value: 300, suffix: "ms", prefix: "< " },
];

export function LandingPage() {
  return (
    <div>
      <section className="relative overflow-hidden px-4 pb-28 pt-24 sm:px-6 lg:px-8">
        <Aurora />
        <div className="mx-auto max-w-4xl text-center">
          <Reveal>
            <div className="mx-auto mb-7 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium tracking-wide text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Built for the way students actually work
            </div>
          </Reveal>

          <AnimatedHeadline
            text="Your student life, organized and calm."
            highlightLast={3}
            className="text-5xl font-medium leading-[1.08] tracking-tight sm:text-7xl"
          />

          <Reveal delay={0.3}>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              NeuroNest brings your tasks, goals, and Google Classroom assignments into one beautiful workspace —
              with AI wellness tools arriving soon.
            </p>
          </Reveal>

          <Reveal delay={0.42}>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link to="/register">
                  Get started free <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="glass" asChild>
                <Link to="/features">Explore features</Link>
              </Button>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.5}>
          <div className="mt-16">
            <p className="mb-5 text-center text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground/70">
              Built for every major
            </p>
            <Marquee>
              {MAJORS.map((m) => (
                <span key={m} className="font-serif text-xl text-muted-foreground/60 sm:text-2xl">
                  {m}
                </span>
              ))}
            </Marquee>
          </div>
        </Reveal>

        <Reveal delay={0.55} y={40}>
          <TiltCard className="glass-strong relative mx-auto mt-14 max-w-5xl rounded-[28px] p-2 shadow-2xl shadow-black/10" maxTilt={4}>
            <div className="grid gap-4 rounded-3xl bg-muted/25 p-8 sm:grid-cols-3">
              {STATS.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="font-serif text-4xl font-medium text-gradient">
                    <CountUp value={stat.value} suffix={stat.suffix} prefix={stat.prefix} />
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </TiltCard>
        </Reveal>
      </section>

      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">
              Everything, in one calm workspace
            </h2>
            <p className="mt-4 text-muted-foreground">
              Core productivity tools are ready today. AI wellness features are being built in the open.
            </p>
          </Reveal>

          <RevealGroup className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <RevealItem key={feature.title}>
                <TiltCard className="group h-full" maxTilt={6}>
                  <Card className="h-full transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/10">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-brand shadow-lg shadow-primary/25">
                          <feature.icon className="h-5 w-5 text-primary-foreground" />
                        </div>
                        {feature.status === "soon" && <StatusBadge status="coming-soon" />}
                      </div>
                      <h3 className="mt-4 font-serif text-lg font-medium">{feature.title}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </TiltCard>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <RevealGroup className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-3">
          {[
            { icon: BarChart3, title: "See your real progress", body: "Live dashboards that turn scattered tasks into a clear picture of where your semester stands." },
            { icon: ShieldCheck, title: "Secure by default", body: "JWT auth, hashed passwords, encrypted Classroom tokens, and role-based access built in from day one." },
            { icon: GraduationCap, title: "Classroom-native", body: "Connect once — assignments and deadlines sync automatically, no manual copy-pasting." },
          ].map((item) => (
            <RevealItem key={item.title}>
              <div className="glass h-full rounded-2xl p-7">
                <item.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 font-serif text-lg font-medium">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <Quote className="mx-auto h-8 w-8 text-primary/50" />
          <p className="mt-6 font-serif text-2xl font-normal italic leading-relaxed text-foreground/90 sm:text-3xl">
            "We didn't want another cluttered dashboard. We wanted something that feels as considered as the
            institutions it's built for — calm, precise, and genuinely useful."
          </p>
          <p className="mt-5 text-sm font-medium text-muted-foreground">— The NeuroNest team</p>
        </Reveal>
      </section>

      <section className="px-4 pb-28 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[32px] px-8 py-16 text-center shadow-2xl">
            <Aurora className="opacity-70" />
            <div className="glass-strong absolute inset-0 -z-10" />
            <h2 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">
              Ready to get your semester in order?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
              Create your free NeuroNest account and connect Google Classroom in under two minutes.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link to="/register">
                  Create free account <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/pricing">View pricing</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

