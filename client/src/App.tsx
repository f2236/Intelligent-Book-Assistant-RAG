import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { ProtectedRoute, AdminRoute, AdminGuestOnlyRoute, GuestOnlyRoute } from "@/components/shared/ProtectedRoute";
import { FullscreenLoader } from "@/components/shared/FullscreenLoader";

function lazyPage<T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T
) {
  return lazy(() => loader().then((m) => ({ default: m[name] })));
}

const LandingPage = lazyPage(() => import("@/pages/marketing/LandingPage"), "LandingPage");
const AboutPage = lazyPage(() => import("@/pages/marketing/AboutPage"), "AboutPage");
const FeaturesPage = lazyPage(() => import("@/pages/marketing/FeaturesPage"), "FeaturesPage");
const PricingPage = lazyPage(() => import("@/pages/marketing/PricingPage"), "PricingPage");
const ContactPage = lazyPage(() => import("@/pages/marketing/ContactPage"), "ContactPage");
const PortalSelectPage = lazyPage(() => import("@/pages/marketing/PortalSelectPage"), "PortalSelectPage");

const LoginPage = lazyPage(() => import("@/pages/auth/LoginPage"), "LoginPage");
const RegisterPage = lazyPage(() => import("@/pages/auth/RegisterPage"), "RegisterPage");
const ForgotPasswordPage = lazyPage(() => import("@/pages/auth/ForgotPasswordPage"), "ForgotPasswordPage");
const ResetPasswordPage = lazyPage(() => import("@/pages/auth/ResetPasswordPage"), "ResetPasswordPage");
const VerifyEmailPage = lazyPage(() => import("@/pages/auth/VerifyEmailPage"), "VerifyEmailPage");
const GoogleCallbackPage = lazyPage(() => import("@/pages/auth/GoogleCallbackPage"), "GoogleCallbackPage");

const DashboardPage = lazyPage(() => import("@/pages/dashboard/DashboardPage"), "DashboardPage");
const ProfilePage = lazyPage(() => import("@/pages/dashboard/ProfilePage"), "ProfilePage");
const SettingsPage = lazyPage(() => import("@/pages/dashboard/SettingsPage"), "SettingsPage");

const TasksPage = lazyPage(() => import("@/pages/tasks/TasksPage"), "TasksPage");
const CalendarPage = lazyPage(() => import("@/pages/calendar/CalendarPage"), "CalendarPage");
const GoalsPage = lazyPage(() => import("@/pages/goals/GoalsPage"), "GoalsPage");
const NotificationsPage = lazyPage(() => import("@/pages/notifications/NotificationsPage"), "NotificationsPage");
const ClassroomPage = lazyPage(() => import("@/pages/classroom/ClassroomPage"), "ClassroomPage");

const AIPlannerPage = lazyPage(() => import("@/pages/wellness/AIPlannerPage"), "AIPlannerPage");
const MoodTrackerPage = lazyPage(() => import("@/pages/wellness/MoodTrackerPage"), "MoodTrackerPage");
const StressTrackerPage = lazyPage(() => import("@/pages/wellness/StressTrackerPage"), "StressTrackerPage");
const AIWellnessPage = lazyPage(() => import("@/pages/wellness/AIWellnessPage"), "AIWellnessPage");
const ChatbotPage = lazyPage(() => import("@/pages/wellness/ChatbotPage"), "ChatbotPage");
const StudyRecommendationsPage = lazyPage(
  () => import("@/pages/wellness/StudyRecommendationsPage"),
  "StudyRecommendationsPage"
);

const PomodoroPage = lazyPage(() => import("@/pages/productivity/PomodoroPage"), "PomodoroPage");
const AnalyticsPage = lazyPage(() => import("@/pages/productivity/AnalyticsPage"), "AnalyticsPage");
const WeeklyReportsPage = lazyPage(() => import("@/pages/productivity/WeeklyReportsPage"), "WeeklyReportsPage");
const FeedbackPage = lazyPage(() => import("@/pages/feedback/FeedbackPage"), "FeedbackPage");
const AdminPage = lazyPage(() => import("@/pages/admin/AdminPage"), "AdminPage");
const AdminLoginPage = lazyPage(() => import("@/pages/admin/AdminLoginPage"), "AdminLoginPage");

const NotFoundPage = lazyPage(() => import("@/pages/NotFoundPage"), "NotFoundPage");

export default function App() {
  return (
    <Suspense fallback={<FullscreenLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        <Route path="/portal" element={<PortalSelectPage />} />

        <Route element={<GuestOnlyRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          </Route>
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
        </Route>
        <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/classroom" element={<ClassroomPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />

            <Route path="/ai-planner" element={<AIPlannerPage />} />
            <Route path="/mood-tracker" element={<MoodTrackerPage />} />
            <Route path="/stress-tracker" element={<StressTrackerPage />} />
            <Route path="/ai-wellness" element={<AIWellnessPage />} />
            <Route path="/chatbot" element={<ChatbotPage />} />
            <Route path="/study-recommendations" element={<StudyRecommendationsPage />} />

            <Route path="/pomodoro" element={<PomodoroPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/reports" element={<WeeklyReportsPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
          </Route>
        </Route>

        <Route element={<AdminGuestOnlyRoute />}>
          <Route path="/admin/login" element={<AdminLoginPage />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
