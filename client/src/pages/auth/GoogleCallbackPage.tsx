import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { fetchMe } from "@/features/auth/api";
import { FullscreenLoader } from "@/components/shared/FullscreenLoader";

export function GoogleCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  const setUser = useAuthStore((s) => s.setUser);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const accessToken = searchParams.get("accessToken");
    if (!accessToken) {
      toast.error("Google sign-in failed. Please try again.");
      navigate("/login", { replace: true });
      return;
    }

    setAccessToken(accessToken);
    fetchMe()
      .then((user) => {
        setUser(user);
        toast.success(`Welcome, ${user.name.split(" ")[0]}`);
        navigate("/dashboard", { replace: true });
      })
      .catch(() => {
        toast.error("Could not complete Google sign-in. Please try again.");
        navigate("/login", { replace: true });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <FullscreenLoader />;
}
