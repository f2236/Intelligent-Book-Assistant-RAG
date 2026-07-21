import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { format } from "date-fns";
import { Search, ShieldOff, ShieldCheck, Users, Eye, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { SkeletonList } from "@/components/shared/SkeletonBlock";
import { StudentDetailDialog } from "@/components/admin/StudentDetailDialog";
import { useStudents, useSetStudentActive } from "@/features/admin/hooks";
import type { Student } from "@/types";

type StatusFilter = "all" | "active" | "deactivated";

function exportStudentsCsv(students: Student[]) {
  const headers = ["Name", "Email", "Status", "Email Verified", "University", "Joined", "Last Login", "Tasks Completed", "Tasks Total", "Goals"];
  const rows = students.map((s) => [
    s.name,
    s.email,
    s.isActive ? "Active" : "Deactivated",
    s.isEmailVerified ? "Yes" : "No",
    s.university,
    format(new Date(s.createdAt), "yyyy-MM-dd"),
    s.lastLoginAt ? format(new Date(s.lastLoginAt), "yyyy-MM-dd") : "Never",
    String(s.completedTaskCount),
    String(s.taskCount),
    String(s.goalCount),
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `neuronest-students-${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function StudentsTable() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [deactivating, setDeactivating] = useState<Student | null>(null);
  const [viewing, setViewing] = useState<Student | null>(null);
  const { data: students, isLoading } = useStudents();
  const setActive = useSetStudentActive();

  const filtered = useMemo(() => {
    let list = students || [];
    if (statusFilter === "active") list = list.filter((s) => s.isActive);
    if (statusFilter === "deactivated") list = list.filter((s) => !s.isActive);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
    }
    return list;
  }, [students, statusFilter, search]);

  const activeCount = (students || []).filter((s) => s.isActive).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
          <TabsList>
            <TabsTrigger value="all">All ({students?.length || 0})</TabsTrigger>
            <TabsTrigger value="active">Active ({activeCount})</TabsTrigger>
            <TabsTrigger value="deactivated">Deactivated ({(students?.length || 0) - activeCount})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex gap-2">
          <div className="relative sm:w-64">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search students..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Button
            variant="outline"
            onClick={() => exportStudentsCsv(students || [])}
            disabled={!students?.length}
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      {isLoading ? (
        <SkeletonList rows={5} />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <Users className="h-8 w-8 text-muted-foreground" />
            <p className="font-medium">No students found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {filtered.map((student) => (
              <motion.div
                key={student.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                onClick={() => setViewing(student)}
                className="glass flex cursor-pointer flex-col gap-3 rounded-xl p-4 transition-colors hover:border-primary/30 sm:flex-row sm:items-center"
              >
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarImage src={student.avatarUrl} alt={student.name} />
                  <AvatarFallback>{student.name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">{student.name}</p>
                    <Badge variant={student.isActive ? "success" : "destructive"}>
                      {student.isActive ? "Active" : "Deactivated"}
                    </Badge>
                    {!student.isEmailVerified && (
                      <Badge variant="outline" className="text-[10px]">
                        Unverified
                      </Badge>
                    )}
                  </div>
                  <p className="truncate font-mono text-xs text-muted-foreground">{student.email}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Joined {format(new Date(student.createdAt), "MMM d, yyyy")}
                    {student.lastLoginAt && ` · Last login ${format(new Date(student.lastLoginAt), "MMM d, yyyy")}`}
                    {` · ${student.completedTaskCount}/${student.taskCount} tasks done`}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2" onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="sm" onClick={() => setViewing(student)}>
                    <Eye className="h-3.5 w-3.5" /> View
                  </Button>
                  {student.isActive ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setDeactivating(student)}
                    >
                      <ShieldOff className="h-3.5 w-3.5" /> Deactivate
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActive.mutate({ id: student.id, isActive: true })}
                      disabled={setActive.isPending}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Activate
                    </Button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deactivating)}
        onOpenChange={(open) => !open && setDeactivating(null)}
        title="Deactivate student"
        description={`"${deactivating?.name}" will be signed out of every device and unable to log back in until reactivated.`}
        confirmLabel="Deactivate"
        isPending={setActive.isPending}
        onConfirm={() =>
          deactivating &&
          setActive.mutate(
            { id: deactivating.id, isActive: false },
            { onSuccess: () => setDeactivating(null) }
          )
        }
      />

      <StudentDetailDialog student={viewing} open={Boolean(viewing)} onOpenChange={(open) => !open && setViewing(null)} />
    </div>
  );
}
