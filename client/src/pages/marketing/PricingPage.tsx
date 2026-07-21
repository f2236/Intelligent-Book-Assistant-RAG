import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Aurora } from "@/components/shared/Aurora";
import { Reveal } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Everything you need to organize a semester.",
    features: ["Unlimited tasks & goals", "Calendar view", "Google Classroom sync", "Email + browser notifications"],
    cta: "Get started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$6",
    period: "/ month",
    description: "For students who want the full AI wellness suite.",
    features: [
      "Everything in Free",
      "AI Study Planner",
      "Mood & stress tracking",
      "AI chatbot & study recommendations",
      "Advanced analytics & weekly reports",
    ],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Campus",
    price: "Custom",
    period: "",
    description: "For universities and student organizations.",
    features: ["Everything in Pro", "Admin analytics dashboard", "Bulk roster & CSV export", "Priority support"],
    cta: "Contact us",
    highlighted: false,
  },
];

export function PricingPage() {
  return (
    <div>
      <section className="relative overflow-hidden px-4 py-24 text-center sm:px-6 lg:px-8">
        <Aurora />
        <Reveal>
          <Badge variant="warning" className="mb-4">
            Demo pricing — no real billing is connected
          </Badge>
          <h1 className="font-serif text-5xl font-medium tracking-tight sm:text-6xl">
            Simple pricing, built to scale with you
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Start free with the full task, goal, and Classroom toolkit. Upgrade later for the AI wellness suite as
            it ships.
          </p>
        </Reveal>
      </section>

      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <TiltCard maxTilt={plan.highlighted ? 4 : 6} className="h-full">
                <Card
                  className={cn(
                    "flex h-full flex-col",
                    plan.highlighted && "border-primary/40 shadow-xl shadow-primary/10 ring-1 ring-primary/30"
                  )}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif text-xl font-medium">{plan.name}</h3>
                      {plan.highlighted && <Badge>Most popular</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="font-serif text-3xl font-medium">{plan.price}</span>
                      <span className="text-sm text-muted-foreground">{plan.period}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <ul className="space-y-2.5">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" variant={plan.highlighted ? "default" : "outline"} asChild>
                      <Link to={plan.name === "Campus" ? "/contact" : "/register"}>{plan.cta}</Link>
                    </Button>
                  </CardFooter>
                </Card>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
