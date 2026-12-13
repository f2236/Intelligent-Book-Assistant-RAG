import { ShieldCheck, Users, UserCheck, UserX, CheckSquare, MessageSquareHeart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StudentsTable } from "@/components/admin/StudentsTable";
import { useStudents } from "@/features/admin/hooks";
import { cn } from "@/lib/utils";

function AdminStat({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  accent: "primary" | "success" | "destructive" | "secondary";
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between pt-6">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
        </div>
        <div
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-md",
            accent === "primary" && "bg-primary/15 text-primary",
            accent === "success" && "bg-success/15 text-success",
            accent === "destructive" && "bg-destructive/15 text-destructive",
            accent === "secondary" && "bg-secondary/20 text-secondary-foreground"
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminPage() {
  const { data: students } = useStudents();
  const { data: feedback } = useQuery({ queryKey: ["admin", "feedback"], queryFn: async () => (await api.get<{ data: { feedback: Array<{ _id: string; category: string; rating: number | null; message: string; status: string; createdAt: string; user?: { name: string; email: string } }> } }>("/admin/feedback")).data.data.feedback });

  const totalStudents = students?.length || 0;
  const activeStudents = (students || []).filter((s) => s.isActive).length;
  const deactivatedStudents = totalStudents - activeStudents;
  const totalTasks = (students || []).reduce((sum, s) => sum + s.taskCount, 0);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-gradient-brand shadow-lg shadow-primary/25">
            <ShieldCheck className="h-5 w-5 text-primary-foreground" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Student accounts</h1>
            <p className="text-sm text-muted-foreground">View every registered student and control account access.</p>
          </div>
        </div>
        <Badge variant="secondary">Admin only</Badge>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminStat icon={Users} label="Total students" value={totalStudents} accent="primary" />
        <AdminStat icon={UserCheck} label="Active" value={activeStudents} accent="success" />
        <AdminStat icon={UserX} label="Deactivated" value={deactivatedStudents} accent="destructive" />
        <AdminStat icon={CheckSquare} label="Tasks created" value={totalTasks} accent="secondary" />
      </div>

      <StudentsTable />

      <section className="space-y-4">
        <div className="flex items-center gap-2"><MessageSquareHeart className="h-5 w-5 text-primary" /><h2 className="text-lg font-semibold">Student feedback</h2></div>
        {!feedback?.length ? <p className="text-sm text-muted-foreground">No feedback submissions yet.</p> : feedback.map((item) => <Card key={item._id}><CardContent className="space-y-2 pt-5"><div className="flex flex-wrap items-center justify-between gap-2"><div className="text-sm font-medium">{item.category} {item.rating ? `· ${item.rating}/5` : ""}</div><span className="text-xs text-muted-foreground">{item.user?.name || "Student"} · {new Date(item.createdAt).toLocaleDateString()} · {item.status}</span></div><p className="whitespace-pre-wrap text-sm">{item.message}</p></CardContent></Card>)}
      </section>
    </div>
  );
}
