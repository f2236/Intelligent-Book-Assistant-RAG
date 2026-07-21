import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, LogOut, SunMoon, CornerDownLeft, ArrowUp, ArrowDown } from "lucide-react";
import { useCommandPaletteStore } from "@/store/commandPaletteStore";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";
import { useLogout } from "@/features/auth/hooks";
import { NAV_SECTIONS, type NavItem } from "@/components/layout/nav-config";
import { cn } from "@/lib/utils";

interface CommandEntry {
  id: string;
  label: string;
  group: string;
  icon: NavItem["icon"];
  functional?: boolean;
  run: () => void;
}

export function CommandPalette() {
  const isOpen = useCommandPaletteStore((s) => s.isOpen);
  const open = useCommandPaletteStore((s) => s.open);
  const close = useCommandPaletteStore((s) => s.close);
  const navigate = useNavigate();
  const role = useAuthStore((s) => s.user?.role);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const logout = useLogout();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    function handleKeydown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  }, [open]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [isOpen]);

  const entries = useMemo<CommandEntry[]>(() => {
    const navEntries: CommandEntry[] = NAV_SECTIONS.flatMap((section) =>
      section.items
        .filter((item) => !item.adminOnly || role === "admin")
        .map((item) => ({
          id: `nav-${item.to}`,
          label: item.label,
          group: "Navigate",
          icon: item.icon,
          functional: item.functional,
          run: () => navigate(item.to),
        }))
    );

    const actionEntries: CommandEntry[] = [
      { id: "action-theme", label: "Toggle dark / light theme", group: "Actions", icon: SunMoon, run: toggleTheme },
      { id: "action-logout", label: "Log out", group: "Actions", icon: LogOut, run: () => logout.mutate(undefined, { onSuccess: () => navigate("/login") }) },
    ];

    return [...navEntries, ...actionEntries];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const filtered = useMemo(() => {
    if (!query.trim()) return entries;
    const q = query.toLowerCase();
    return entries.filter((e) => e.label.toLowerCase().includes(q));
  }, [entries, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const select = (entry: CommandEntry) => {
    entry.run();
    close();
  };

  const handleKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") {
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const entry = filtered[activeIndex];
      if (entry) select(entry);
    }
  };

  let runningIndex = -1;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-110 flex items-start justify-center bg-black/60 backdrop-blur-sm px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="glass-strong w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, run an action..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <kbd className="hidden shrink-0 rounded-md border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline-block">
                Esc
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">No matches</p>
              )}

              {["Navigate", "Actions"].map((group) => {
                const items = filtered.filter((e) => e.group === group);
                if (!items.length) return null;

                return (
                  <div key={group} className="mb-2 last:mb-0">
                    <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                      {group}
                    </p>
                    {items.map((entry) => {
                      runningIndex += 1;
                      const isActive = runningIndex === activeIndex;
                      return (
                        <button
                          key={entry.id}
                          onMouseEnter={() => setActiveIndex(runningIndex)}
                          onClick={() => select(entry)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-sm transition-colors",
                            isActive ? "bg-gradient-brand text-primary-foreground" : "hover:bg-muted/50"
                          )}
                        >
                          <entry.icon className="h-4 w-4 shrink-0" />
                          <span className="flex-1 truncate">{entry.label}</span>
                          {entry.functional === false && (
                            <span className={cn("h-1.5 w-1.5 rounded-full", isActive ? "bg-primary-foreground/70" : "bg-warning")} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-4 border-t border-border/60 px-4 py-2.5 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <ArrowUp className="h-3 w-3" />
                <ArrowDown className="h-3 w-3" /> Navigate
              </span>
              <span className="flex items-center gap-1">
                <CornerDownLeft className="h-3 w-3" /> Select
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
