import { Outlet, useLocation } from "react-router-dom";
import { PublicNavbar } from "./PublicNavbar";
import { PublicFooter } from "./PublicFooter";
import { PageTransition } from "@/components/shared/PageTransition";

export function PublicLayout() {
  const location = useLocation();

  return (
    <div className="theme-nova flex min-h-svh flex-col">
      <PublicNavbar />
      <main className="flex-1">
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <PublicFooter />
    </div>
  );
}
