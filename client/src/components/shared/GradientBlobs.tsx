import { cn } from "@/lib/utils";

/** Decorative animated gradient blobs used behind hero/auth/marketing sections. */
export function GradientBlobs({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)} aria-hidden="true">
      <div className="animate-blob absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
      <div
        className="animate-blob absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full bg-secondary/25 blur-3xl"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="animate-blob absolute bottom-[-6rem] left-1/3 h-80 w-80 rounded-full bg-accent/25 blur-3xl"
        style={{ animationDelay: "-11s" }}
      />
    </div>
  );
}
