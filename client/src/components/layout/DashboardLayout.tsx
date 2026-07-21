import { Outlet, useLocation } from "react-router-dom";
import { DesktopSidebar, MobileSidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { PageTransition } from "@/components/shared/PageTransition";
import { CommandPalette } from "@/components/shared/CommandPalette";

export function DashboardLayout() {
  const location = useLocation();

  return (
    <div className="relative flex min-h-svh bg-background">
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-70"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 0%, color-mix(in oklch, var(--primary), transparent 90%), transparent 40%)," +
            "radial-gradient(circle at 88% 18%, color-mix(in oklch, var(--secondary), transparent 92%), transparent 42%)," +
            "radial-gradient(circle at 40% 100%, color-mix(in oklch, var(--accent), transparent 94%), transparent 45%)",
        }}
      />
      <DesktopSidebar />
      <MobileSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 p-4 lg:p-8">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
