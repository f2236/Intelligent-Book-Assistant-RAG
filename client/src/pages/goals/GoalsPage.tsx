import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Target } from "lucide-react";
import { useGoals, useDeleteGoal } from "@/features/goals/hooks";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GoalCard } from "@/components/goals/GoalCard";
import { GoalFormDialog } from "@/components/goals/GoalFormDialog";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { TiltCard } from "@/components/shared/TiltCard";
import { SkeletonCard } from "@/components/shared/SkeletonBlock";
import type { Goal, GoalStatus } from "@/types";

export function GoalsPage() {
  const [tab, setTab] = useState<GoalStatus | "all">("active");
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null);

  const { data: goals, isLoading } = useGoals(tab === "all" ? undefined : tab);
  const deleteGoal = useDeleteGoal();

  const openCreate = () => {
    setEditingGoal(null);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Goals</h1>
          <p className="mt-1 text-sm text-muted-foreground">Break big ambitions into trackable milestones.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> New goal
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as GoalStatus | "all")}>
        <TabsList>
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
          <TabsTrigger value="all">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (goals || []).length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-16 text-center">
            <Target className="h-8 w-8 text-muted-foreground" />
            <p className="font-medium">No goals here yet</p>
            <p className="text-sm text-muted-foreground">Set a goal and break it into milestones.</p>
            <Button className="mt-2" onClick={openCreate}>
              <Plus className="h-4 w-4" /> New goal
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {(goals || []).map((goal) => (
              <motion.div
                key={goal._id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              >
                <TiltCard maxTilt={3} className="h-full">
                  <GoalCard
                    goal={goal}
                    onEdit={() => {
                      setEditingGoal(goal);
                      setFormOpen(true);
                    }}
                    onDelete={() => setDeletingGoal(goal)}
                  />
                </TiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <GoalFormDialog open={formOpen} onOpenChange={setFormOpen} goal={editingGoal} />

      <ConfirmDialog
        open={Boolean(deletingGoal)}
        onOpenChange={(open) => !open && setDeletingGoal(null)}
        title="Delete goal"
        description={`"${deletingGoal?.title}" will be permanently deleted.`}
        confirmLabel="Delete"
        isPending={deleteGoal.isPending}
        onConfirm={() =>
          deletingGoal &&
          deleteGoal.mutate(deletingGoal._id, {
            onSuccess: () => setDeletingGoal(null),
          })
        }
      />
    </div>
  );
}
