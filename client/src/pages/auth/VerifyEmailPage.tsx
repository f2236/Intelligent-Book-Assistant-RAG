import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifyEmail, resendVerification } from "@/features/auth/api";
import { getApiErrorMessage } from "@/lib/api";

const schema = z.object({ email: z.string().email("Enter a valid email") });
type FormValues = z.infer<typeof schema>;

export function VerifyEmailPage() {
  const { token } = useParams<{ token: string }>();
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) return;
    verifyEmail(token)
      .then(() => setStatus("success"))
      .catch((err) => {
        setStatus("error");
        setErrorMessage(getApiErrorMessage(err, "This verification link is invalid or has expired"));
      });
  }, [token]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const resend = useMutation({ mutationFn: (values: FormValues) => resendVerification(values.email) });

  if (status === "verifying") {
    return (
      <div className="flex flex-col items-center py-6 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">Verifying your email...</p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-brand shadow-lg shadow-primary/25">
          <CheckCircle2 className="h-6 w-6 text-primary-foreground" />
        </div>
        <h1 className="font-serif text-2xl font-medium">Email verified</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your email address has been confirmed.</p>
        <Button className="mt-6 w-full" asChild>
          <Link to="/login">Continue to login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-destructive/15">
        <XCircle className="h-6 w-6 text-destructive" />
      </div>
      <h1 className="font-serif text-2xl font-medium">Link expired</h1>
      <p className="mt-2 text-sm text-muted-foreground">{errorMessage}</p>

      {resend.isSuccess ? (
        <p className="mt-6 text-sm text-success">If that account exists, a new link is on its way.</p>
      ) : (
        <form onSubmit={handleSubmit((v) => resend.mutate(v))} className="mt-6 space-y-3 text-left">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="email" type="email" placeholder="you@university.edu" className="pl-10" {...register("email")} />
          </div>
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          <Button type="submit" className="w-full" disabled={resend.isPending}>
            {resend.isPending ? "Sending..." : "Resend verification email"}
          </Button>
        </form>
      )}
    </div>
  );
}
