import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Target,
  Bell,
  GraduationCap,
  Wand2,
  Smile,
  Activity,
  HeartPulse,
  MessageCircle,
  BookOpen,
  Timer,
  BarChart3,
  FileBarChart,
  MessageSquareHeart,
  User,
  Settings,
} from "lucide-react";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  functional: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, functional: true },
      { label: "Tasks", to: "/tasks", icon: CheckSquare, functional: true },
      { label: "Calendar", to: "/calendar", icon: CalendarDays, functional: true },
      { label: "Goals", to: "/goals", icon: Target, functional: true },
      { label: "Notifications", to: "/notifications", icon: Bell, functional: true },
      { label: "Google Classroom", to: "/classroom", icon: GraduationCap, functional: true },
    ],
  },
  {
    title: "Wellness & AI",
    items: [
      { label: "AI Study Planner", to: "/ai-planner", icon: Wand2, functional: true },
      { label: "Mood Tracker", to: "/mood-tracker", icon: Smile, functional: true },
      { label: "Stress Tracker", to: "/stress-tracker", icon: Activity, functional: true },
      { label: "AI Wellness", to: "/ai-wellness", icon: HeartPulse, functional: true },
      { label: "AI Chatbot", to: "/chatbot", icon: MessageCircle, functional: true },
      { label: "Study Recommendations", to: "/study-recommendations", icon: BookOpen, functional: true },
    ],
  },
  {
    title: "Productivity",
    items: [
      { label: "Pomodoro", to: "/pomodoro", icon: Timer, functional: true },
      { label: "Analytics", to: "/analytics", icon: BarChart3, functional: true },
      { label: "Weekly Reports", to: "/reports", icon: FileBarChart, functional: true },
      { label: "Feedback", to: "/feedback", icon: MessageSquareHeart, functional: true },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Profile", to: "/profile", icon: User, functional: true },
      { label: "Settings", to: "/settings", icon: Settings, functional: true },
    ],
  },
];
