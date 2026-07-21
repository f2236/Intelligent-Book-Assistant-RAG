import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateGoal, useUpdateGoal } from "@/features/goals/hooks";
import type { Goal } from "@/types";

const schema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).optional(),
  category: z.string().max(80).optional(),
  targetDate: z.string().optional(),
  milestones: z.array(z.object({ title: z.string().min(1, "Milestone can't be empty"), done: z.boolean() })),
});

type FormValues = z.infer<typeof schema>;

export function GoalFormDialog({
  open,
  onOpenChange,
  goal,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal?: Goal | null;
}) {
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const isEditing = Boolean(goal);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "", category: "Academic", targetDate: "", milestones: [] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "milestones" });

  useEffect(() => {
    if (open) {
      reset({
        title: goal?.title || "",
        description: goal?.description || "",
        category: goal?.category || "Academic",
        targetDate: goal?.targetDate ? goal.targetDate.slice(0, 10) : "",
        milestones: goal?.milestones.map((m) => ({ title: m.title, done: m.done })) || [],
      });
    }
  }, [open, goal, reset]);

  const onSubmit = (values: FormValues) => {
    const doneCount = values.milestones.filter((m) => m.done).length;
    const progress = values.milestones.length ? Math.round((doneCount / values.milestones.length) * 100) : undefined;
    const payload = { ...values, targetDate: values.targetDate || null, ...(progress !== undefined ? { progress } : {}) };
    const onSuccess = () => onOpenChange(false);

    if (isEditing && goal) {
      updateGoal.mutate({ id: goal._id, payload }, { onSuccess });
    } else {
      createGoal.mutate(payload, { onSuccess });
    }
  };

  const isPending = createGoal.isPending || updateGoal.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit goal" : "New goal"}</DialogTitle>
          <DialogDescription>Break your goal into milestones to track progress automatically.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="e.g. Finish thesis first draft" {...register("title")} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Optional notes" {...register("description")} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <Input id="category" placeholder="e.g. Academic" {...register("category")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="targetDate">Target date</Label>
              <Input id="targetDate" type="date" {...register("targetDate")} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Milestones</Label>
              <Button type="button" variant="ghost" size="sm" onClick={() => append({ title: "", done: false })}>
                <Plus className="h-3.5 w-3.5" /> Add
              </Button>
            </div>
            {fields.length === 0 && (
              <p className="text-xs text-muted-foreground">No milestones yet — progress can be tracked manually.</p>
            )}
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <Input placeholder={`Milestone ${index + 1}`} {...register(`milestones.${index}.title` as const)} />
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : isEditing ? "Save changes" : "Create goal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
