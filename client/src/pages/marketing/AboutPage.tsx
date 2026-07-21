import { GraduationCap, Target, HeartPulse, Rocket } from "lucide-react";
import { Aurora } from "@/components/shared/Aurora";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { Card, CardContent } from "@/components/ui/card";

const VALUES = [
  { icon: GraduationCap, title: "Student-first", body: "Every feature starts from a real student workflow, not a generic productivity template." },
  { icon: Target, title: "Focused, not bloated", body: "We ship a small number of things that work reliably instead of a hundred half-finished ones." },
  { icon: HeartPulse, title: "Wellness as infrastructure", body: "Mental health tooling is being built as a first-class citizen, not a bolt-on feature." },
  { icon: Rocket, title: "Built in the open", body: "Sprint by sprint — you can see exactly what's live today and what's coming next." },
];

export function AboutPage() {
  return (
    <div>
      <section className="relative overflow-hidden px-4 py-24 text-center sm:px-6 lg:px-8">
        <Aurora />
        <Reveal>
          <h1 className="font-serif text-5xl font-medium tracking-tight sm:text-6xl">
            Built by students, <span className="text-gradient">for students</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            NeuroNest started as a final-year project with a simple premise: student productivity tools shouldn't
            feel like enterprise software, and student wellness shouldn't be an afterthought.
          </p>
        </Reveal>
      </section>

      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <RevealGroup className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2">
          {VALUES.map((v) => (
            <RevealItem key={v.title}>
              <TiltCard maxTilt={5}>
                <Card className="h-full">
                  <CardContent className="flex gap-4 pt-6">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-brand shadow-lg shadow-primary/25">
                      <v.icon className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-medium">{v.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{v.body}</p>
                    </div>
                  </CardContent>
                </Card>
              </TiltCard>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <Reveal className="glass mx-auto max-w-4xl rounded-2xl p-8 text-center">
          <h2 className="font-serif text-2xl font-medium">Where we are today</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground">
            Authentication, profiles, task management, goals, notifications, and Google Classroom sync are live and
            fully functional. AI wellness, mood tracking, the chatbot, Pomodoro, and analytics are in active
            development — you can preview their design throughout the app today.
          </p>
        </Reveal>
      </section>
    </div>
  );
}
