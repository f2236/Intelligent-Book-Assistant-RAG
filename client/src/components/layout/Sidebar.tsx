import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronsLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/Logo";
import { NAV_SECTIONS } from "./nav-config";
import { useUIStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";

function SidebarContent({ collapsed }: { collapsed: boolean }) {
  const role = useAuthStore((s) => s.user?.role);
  const setMobileSidebarOpen = useUIStore((s) => s.setMobileSidebarOpen);

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex items-center px-5 py-6", collapsed && "justify-center px-0")}>
        <Logo iconOnly={collapsed} />
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6">
        {NAV_SECTIONS.map((section) => {
          const items = section.items.filter((item) => !item.adminOnly || role === "admin");
          if (!items.length) return null;

          return (
            <div key={section.title}>
              {!collapsed && (
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                  {section.title}
                </p>
              )}
              <div className="space-y-1">
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive ? "text-primary-foreground" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                        collapsed && "justify-center px-0"
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId={collapsed ? "sidebar-active-pill-collapsed" : "sidebar-active-pill"}
                            className="absolute inset-0 rounded-xl bg-gradient-brand shadow-md shadow-primary/25"
                            transition={{ type: "spring", stiffness: 380, damping: 32 }}
                          />
                        )}
                        <item.icon className="relative z-10 h-[18px] w-[18px] shrink-0" />
                        {!collapsed && <span className="relative z-10 flex-1 truncate">{item.label}</span>}
                        {!collapsed && !item.functional && (
                          <span
                            className={cn(
                              "relative z-10 h-1.5 w-1.5 shrink-0 rounded-full",
                              isActive ? "bg-primary-foreground/70" : "bg-warning"
                            )}
                            title="Coming soon"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>
    </div>
  );
}

export function DesktopSidebar() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  return (
    <motion.aside
      animate={{ width: collapsed ? 84 : 272 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
      className="glass sticky top-0 hidden h-svh shrink-0 flex-col border-r lg:flex"
    >
      <SidebarContent collapsed={collapsed} />
      <button
        onClick={toggleSidebar}
        className="mx-3 mb-4 flex items-center justify-center gap-2 rounded-xl border border-border/60 py-2 text-xs text-muted-foreground hover:bg-muted/60"
      >
        <motion.span animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <ChevronsLeft className="h-4 w-4" />
        </motion.span>
        {!collapsed && "Collapse"}
      </button>
    </motion.aside>
  );
}

export function MobileSidebar() {
  const open = useUIStore((s) => s.mobileSidebarOpen);
  const setOpen = useUIStore((s) => s.setMobileSidebarOpen);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            className="glass-strong fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r lg:hidden"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-5 rounded-lg p-1.5 text-muted-foreground hover:bg-muted/60"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent collapsed={false} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
