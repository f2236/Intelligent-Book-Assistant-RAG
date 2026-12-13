import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, ShieldCheck, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminLogin } from "@/features/auth/hooks";
import { getApiErrorMessage } from "@/lib/api";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const adminLogin = useAdminLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: FormValues) => {
    adminLogin.mutate(values, {
      onSuccess: () => navigate("/admin", { replace: true }),
      onError: (err) => toast.error(getApiErrorMessage(err, "Invalid admin credentials")),
    });
  };

  return (
    <div className="theme-admin relative flex min-h-svh items-center justify-center overflow-hidden bg-background px-4">
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 15%, color-mix(in oklch, var(--primary), transparent 88%), transparent 45%)," +
            "radial-gradient(circle at 80% 85%, color-mix(in oklch, var(--secondary), transparent 90%), transparent 45%)",
        }}
      />

      <div className="w-full max-w-sm">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>

        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-lg bg-gradient-brand shadow-lg shadow-primary/30">
            <ShieldCheck className="h-6 w-6 text-primary-foreground" />
          </span>
          <div>
            <p className="text-lg font-semibold">NeuroNest Admin</p>
            <p className="text-xs text-muted-foreground">Restricted access — administrators only</p>
          </div>
        </div>

        <div className="glass-strong rounded-xl p-7 shadow-2xl shadow-black/10">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Admin email</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="email" type="email" placeholder="you@umt.edu.pk" className="pl-10" {...register("email")} />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="password" type="password" placeholder="••••••••" className="pl-10" {...register("password")} />
              </div>
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <Button type="submit" className="w-full" disabled={adminLogin.isPending}>
              {adminLogin.isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Not an administrator?{" "}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Go to student login
          </Link>
        </p>
      </div>
    </div>
  );
}
