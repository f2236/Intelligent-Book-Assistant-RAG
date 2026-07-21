import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useLogout } from "@/features/auth/hooks";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { PageTransition } from "@/components/shared/PageTransition";

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  return (
    <div className="theme-admin min-h-svh bg-background">
      <header className="glass sticky top-0 z-30 border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 lg:px-8">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-gradient-brand shadow-lg shadow-primary/30">
            <ShieldCheck className="h-5 w-5 text-primary-foreground" />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">NeuroNest Admin</p>
            <p className="text-[11px] leading-tight text-muted-foreground">Command Console</p>
          </div>

          <div className="flex-1" />

          <div className="hidden items-center gap-2 sm:flex">
            <Avatar className="h-8 w-8">
              <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="text-right">
              <p className="text-xs font-medium leading-tight">{user?.name}</p>
              <p className="font-mono text-[10px] leading-tight text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => logout.mutate(undefined, { onSuccess: () => navigate("/admin/login") })}
          >
            <LogOut className="h-3.5 w-3.5" /> Log out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  );
}
