import { useEffect, useState } from "react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import {
  Mail,
  MapPin,
  Clock,
  CheckSquare,
  Target,
  BadgeCheck,
  ShieldOff,
  ShieldCheck,
  KeyRound,
  Copy,
  Trash2,
  AlertTriangle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  useSetStudentActive,
  useVerifyStudentEmail,
  useResetStudentPassword,
  useDeleteStudent,
} from "@/features/admin/hooks";
import type { Student } from "@/types";

export function StudentDetailDialog({
  student,
  open,
  onOpenChange,
}: {
  student: Student | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState("");

  const setActive = useSetStudentActive();
  const verifyEmail = useVerifyStudentEmail();
  const resetPassword = useResetStudentPassword();
  const deleteStudent = useDeleteStudent();

  useEffect(() => {
    if (!open) {
      setTempPassword(null);
      setConfirmingDelete(false);
      setConfirmEmail("");
    }
  }, [open]);

  if (!student) return null;

  const canDelete = confirmEmail.trim().toLowerCase() === student.email.toLowerCase();

  const copyPassword = async () => {
    if (!tempPassword) return;
    await navigator.clipboard.writeText(tempPassword);
    toast.success("Copied to clipboard");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage src={student.avatarUrl} alt={student.name} />
              <AvatarFallback className="text-lg">{student.name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 text-left">
              <DialogTitle className="truncate">{student.name}</DialogTitle>
              <DialogDescription className="truncate font-mono text-xs">{student.email}</DialogDescription>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <Badge variant={student.isActive ? "success" : "destructive"}>
                  {student.isActive ? "Active" : "Deactivated"}
                </Badge>
                <Badge variant={student.isEmailVerified ? "outline" : "warning"}>
                  {student.isEmailVerified ? "Email verified" : "Unverified"}
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {student.authProvider}
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 rounded-xl glass p-4 text-sm">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">University</p>
              <p className="font-medium">{student.university || "—"}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Timezone</p>
              <p className="font-medium">{student.timezone}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Joined</p>
              <p className="font-medium">{format(new Date(student.createdAt), "MMM d, yyyy")}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Last login</p>
              <p className="font-medium">{student.lastLoginAt ? format(new Date(student.lastLoginAt), "MMM d, yyyy") : "Never"}</p>
            </div>
          </div>
        </div>

        {student.bio && (
          <p className="rounded-xl glass p-3 text-sm text-muted-foreground">"{student.bio}"</p>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="glass flex items-center gap-3 rounded-xl p-4">
            <CheckSquare className="h-5 w-5 text-primary" />
            <div>
              <p className="text-lg font-bold leading-none">
                {student.completedTaskCount}/{student.taskCount}
              </p>
              <p className="text-xs text-muted-foreground">tasks completed</p>
            </div>
          </div>
          <div className="glass flex items-center gap-3 rounded-xl p-4">
            <Target className="h-5 w-5 text-secondary" />
            <div>
              <p className="text-lg font-bold leading-none">{student.goalCount}</p>
              <p className="text-xs text-muted-foreground">goals set</p>
            </div>
          </div>
        </div>

        <Separator />

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Actions</p>

          <div className="flex flex-wrap gap-2">
            {!student.isEmailVerified && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => verifyEmail.mutate(student.id)}
                disabled={verifyEmail.isPending}
              >
                <BadgeCheck className="h-3.5 w-3.5" /> Mark email verified
              </Button>
            )}

            {student.isActive ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActive.mutate({ id: student.id, isActive: false })}
                disabled={setActive.isPending}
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

            {student.authProvider === "local" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  resetPassword.mutate(student.id, {
                    onSuccess: (password) => setTempPassword(password),
                  })
                }
                disabled={resetPassword.isPending}
              >
                <KeyRound className="h-3.5 w-3.5" /> Reset password
              </Button>
            )}
          </div>

          {tempPassword && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-warning/40 bg-warning/10 p-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-warning">New temporary password (shown once)</p>
                <p className="truncate font-mono text-sm">{tempPassword}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={copyPassword}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-2.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-destructive">
            <AlertTriangle className="h-3.5 w-3.5" /> Danger zone
          </p>

          {!confirmingDelete ? (
            <Button variant="destructive" size="sm" onClick={() => setConfirmingDelete(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete student account
            </Button>
          ) : (
            <div className="space-y-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3">
              <p className="text-xs text-muted-foreground">
                This permanently deletes the account and all of its data. Type{" "}
                <span className="font-medium text-foreground">{student.email}</span> to confirm.
              </p>
              <Input value={confirmEmail} onChange={(e) => setConfirmEmail(e.target.value)} placeholder={student.email} />
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setConfirmingDelete(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={!canDelete || deleteStudent.isPending}
                  onClick={() =>
                    deleteStudent.mutate(student.id, {
                      onSuccess: () => onOpenChange(false),
                    })
                  }
                >
                  {deleteStudent.isPending ? "Deleting..." : "Permanently delete"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
