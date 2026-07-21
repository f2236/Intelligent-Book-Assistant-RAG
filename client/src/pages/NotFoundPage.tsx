import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GradientBlobs } from "@/components/shared/GradientBlobs";

export function NotFoundPage() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 text-center">
      <GradientBlobs />
      <Compass className="h-12 w-12 text-primary" />
      <h1 className="mt-6 text-5xl font-bold tracking-tight">404</h1>
      <p className="mt-3 text-lg font-medium">This page wandered off.</p>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Button className="mt-8" asChild>
        <Link to="/">Back to home</Link>
      </Button>
    </div>
  );
}
