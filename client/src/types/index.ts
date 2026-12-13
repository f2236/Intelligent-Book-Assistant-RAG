export type UserRole = "student" | "admin";
export type AuthProvider = "local" | "google";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  authProvider: AuthProvider;
  isActive: boolean;
  isEmailVerified: boolean;
  university: string;
  bio: string;
  timezone: string;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  authProvider: AuthProvider;
  isActive: boolean;
  isEmailVerified: boolean;
  university: string;
  bio: string;
  timezone: string;
  lastLoginAt: string | null;
  createdAt: string;
  taskCount: number;
  completedTaskCount: number;
  goalCount: number;
}

export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in-progress" | "done";
export type TaskSource = "manual" | "classroom";
export type ClassroomSubmissionState = "not_submitted" | "turned_in" | "returned" | "graded" | "unknown";

export interface Task {
  _id: string;
  user: string;
  title: string;
  description: string;
  subject: string;
  priority: TaskPriority;
  dueDate: string | null;
  status: TaskStatus;
  source: TaskSource;
  classroomAssignmentId: string | null;
  classroomCourseName: string;
  classroomLink: string;
  classroomMaxPoints: number | null;
  classroomSubmissionState: ClassroomSubmissionState;
  classroomGrade: number | null;
  classroomLate: boolean;
  completedAt: string | null;
  linkedGoalId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type GoalStatus = "active" | "completed" | "archived";

export interface Milestone {
  _id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  _id: string;
  user: string;
  title: string;
  description: string;
  category: string;
  targetDate: string | null;
  progress: number;
  milestones: Milestone[];
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType = "task-due" | "task-completed" | "goal-progress" | "classroom-sync" | "system";

export interface AppNotification {
  _id: string;
  user: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  relatedEntity: { kind: "task" | "goal" | "course" | null; id: string | null };
  createdAt: string;
}

export interface Course {
  _id: string;
  classroomCourseId: string;
  name: string;
  section: string;
  room: string;
  courseState: string;
  alternateLink: string;
  lastSyncedAt: string | null;
}

export interface ClassroomStatus {
  configured: boolean;
  connected: boolean;
  status: "connected" | "disconnected" | "error";
  googleEmail: string | null;
  lastSyncedAt: string | null;
  lastSyncError: string | null;
  courseCount: number;
}

export interface IntegrationStatus {
  google: boolean;
  classroom: boolean;
  cloudinary: boolean;
  email: boolean;
  ai: boolean;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  message?: string;
}
