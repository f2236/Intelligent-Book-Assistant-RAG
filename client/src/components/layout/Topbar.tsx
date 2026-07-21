import { Link, useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Menu, Bell, Sun, Moon, LogOut, User as UserIcon, Settings as SettingsIcon, CheckCheck, Search } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";
import { useUIStore } from "@/store/uiStore";
import { useCommandPaletteStore } from "@/store/commandPaletteStore";
import { useLogout } from "@/features/auth/hooks";
import { useNotifications, useMarkAllNotificationsRead, useMarkNotificationRead } from "@/features/notifications/hooks";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function Topbar() {
  const user = useAuthStore((s) => s.user);
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const setMobileSidebarOpen = useUIStore((s) => s.setMobileSidebarOpen);
  const openCommandPalette = useCommandPaletteStore((s) => s.open);
  const navigate = useNavigate();
  const logout = useLogout();
  const isMac = typeof navigator !== "undefined" && /mac/i.test(navigator.platform || navigator.userAgent);

  const { data } = useNotifications();
  const markAllRead = useMarkAllNotificationsRead();
  const markRead = useMarkNotificationRead();

  const unreadCount = data?.unreadCount ?? 0;
  const recent = data?.notifications.slice(0, 6) ?? [];

  return (
    <header className="glass sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 lg:px-6">
      <button
        onClick={() => setMobileSidebarOpen(true)}
        className="rounded-lg p-2 text-muted-foreground hover:bg-muted/60 lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <button
        onClick={openCommandPalette}
        className="hidden items-center gap-2 rounded-xl border border-border/60 bg-muted/30 px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 sm:flex sm:w-64"
      >
        <Search className="h-3.5 w-3.5" />
        <span className="flex-1 text-left">Search...</span>
        <kbd className="flex items-center gap-0.5 rounded-md border border-border/70 bg-background/60 px-1.5 py-0.5 text-[10px] font-medium">
          {isMac ? "⌘" : "Ctrl"}K
        </kbd>
      </button>

      <button
        onClick={openCommandPalette}
        className="rounded-lg p-2 text-muted-foreground hover:bg-muted/60 sm:hidden"
        aria-label="Search"
      >
        <Search className="h-[18px] w-[18px]" />
      </button>

      <div className="flex-1" />

      <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
        {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <div className="flex items-center justify-between px-2.5 py-1.5">
            <DropdownMenuLabel className="p-0">Notifications</DropdownMenuLabel>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllRead.mutate()}
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                <CheckCheck className="h-3 w-3" /> Mark all read
              </button>
            )}
          </div>
          <DropdownMenuSeparator />
          {recent.length === 0 && (
            <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">You're all caught up</p>
          )}
          {recent.map((n) => (
            <DropdownMenuItem
              key={n._id}
              onClick={() => !n.isRead && markRead.mutate(n._id)}
              className="flex-col items-start gap-0.5"
            >
              <span className={cn("flex items-center gap-2 text-sm font-medium", !n.isRead && "text-foreground")}>
                {!n.isRead && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                {n.title}
              </span>
              <span className="text-xs text-muted-foreground">{n.message}</span>
              <span className="text-[10px] text-muted-foreground/70">
                {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
              </span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/notifications" className="justify-center text-sm text-primary">
              View all
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-muted/60">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.avatarUrl} alt={user?.name} />
              <AvatarFallback>{user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="hidden text-sm font-medium sm:inline">{user?.name?.split(" ")[0]}</span>
            {user?.role === "admin" && (
              <Badge variant="secondary" className="hidden sm:inline-flex">
                Admin
              </Badge>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate("/profile")}>
            <UserIcon className="mr-1 h-4 w-4" /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate("/settings")}>
            <SettingsIcon className="mr-1 h-4 w-4" /> Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => logout.mutate(undefined, { onSuccess: () => navigate("/login") })}
            className="text-destructive focus:text-destructive"
          >
            <LogOut className="mr-1 h-4 w-4" /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
