import { Link } from "react-router-dom";
import { GraduationCap, ShieldCheck, ArrowRight, LogIn, UserPlus } from "lucide-react";
import { Aurora } from "@/components/shared/Aurora";
import { Reveal, RevealGroup, RevealItem } from "@/components/shared/Reveal";
import { TiltCard } from "@/components/shared/TiltCard";
import { Logo } from "@/components/shared/Logo";
import { Button } from "@/components/ui/button";

export function PortalSelectPage() {
  return (
    <div className="theme-nova relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 py-12">
      <Aurora />

      <Reveal className="mb-10">
        <Link to="/" className="flex justify-center">
          <Logo />
        </Link>
      </Reveal>

      <Reveal delay={0.08} className="mb-10 text-center">
        <h1 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">
          Who's signing in?
        </h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Choose your portal to continue — students and administrators sign in separately.
        </p>
      </Reveal>

      <RevealGroup className="grid w-full max-w-3xl gap-6 sm:grid-cols-2">
        <RevealItem>
          <TiltCard maxTilt={5} className="h-full">
            <div className="flex h-full flex-col items-center rounded-2xl glass-strong p-8 text-center shadow-xl shadow-black/10">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-brand shadow-lg shadow-primary/30">
                <GraduationCap className="h-8 w-8 text-primary-foreground" />
              </span>
              <h2 className="mt-5 font-serif text-2xl font-medium">Student</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Access your tasks, goals, calendar, and Google Classroom sync.
              </p>

              <div className="mt-6 flex w-full flex-col gap-2.5">
                <Button asChild>
                  <Link to="/register">
                    <UserPlus className="h-4 w-4" /> Create account
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/login">
                    <LogIn className="h-4 w-4" /> Log in
                  </Link>
                </Button>
              </div>
            </div>
          </TiltCard>
        </RevealItem>

        <RevealItem>
          <TiltCard maxTilt={5} className="h-full">
            <Link
              to="/admin/login"
              className="group flex h-full flex-col items-center rounded-2xl glass-strong p-8 text-center shadow-xl shadow-black/10 transition-shadow hover:shadow-2xl"
            >
              <span
                className="grid h-16 w-16 place-items-center rounded-2xl shadow-lg"
                style={{ background: "oklch(0.55 0.21 25)", boxShadow: "0 10px 30px -8px oklch(0.55 0.21 25 / 50%)" }}
              >
                <ShieldCheck className="h-8 w-8 text-white" />
              </span>
              <h2 className="mt-5 font-serif text-2xl font-medium">Administrator</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Manage student accounts and control platform access.
              </p>
              <p className="mt-2 text-xs text-muted-foreground/70">Administrator accounts are provisioned — there's no sign-up.</p>
              <span
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium"
                style={{ color: "oklch(0.55 0.21 25)" }}
              >
                Continue as admin
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </TiltCard>
        </RevealItem>
      </RevealGroup>
    </div>
  );
}
