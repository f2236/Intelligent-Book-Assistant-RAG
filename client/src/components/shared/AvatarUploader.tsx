import { useRef, type ChangeEvent } from "react";
import { Camera, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUploadAvatar } from "@/features/auth/hooks";
import { useIntegrationStatus } from "@/features/config/hooks";
import type { User } from "@/types";

export function AvatarUploader({ user }: { user: User }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadAvatar();
  const { data: integrations } = useIntegrationStatus();

  const handleSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!integrations?.cloudinary) {
      toast.error("Avatar uploads are not configured on this server yet");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    upload.mutate(file);
  };

  return (
    <div className="relative inline-block">
      <Avatar className="h-24 w-24">
        <AvatarImage src={user.avatarUrl} alt={user.name} />
        <AvatarFallback className="text-2xl">{user.name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
      <button
        onClick={() => inputRef.current?.click()}
        disabled={upload.isPending}
        className="absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full bg-gradient-brand text-primary-foreground shadow-lg ring-2 ring-background"
        aria-label="Change avatar"
      >
        {upload.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
      </button>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleSelect} />
    </div>
  );
}
