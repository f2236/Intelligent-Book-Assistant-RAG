import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { queryClient } from "@/lib/queryClient";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ComingSoonOverlay } from "@/components/shared/ComingSoonOverlay";
import { useInitAuth } from "@/features/auth/hooks";

function AuthBootstrap({ children }: { children: ReactNode }) {
  useInitAuth();
  return <>{children}</>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TooltipProvider delayDuration={200}>
          <AuthBootstrap>{children}</AuthBootstrap>
          <ComingSoonOverlay />
          <Toaster
            position="top-right"
            toastOptions={{
              className: "glass-strong !text-foreground",
              style: { background: "var(--color-popover)", color: "var(--color-popover-foreground)" },
            }}
          />
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
