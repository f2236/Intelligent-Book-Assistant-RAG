import { useRef, type PointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

/** Rich, mouse-reactive aurora/mesh background for hero sections. */
export function Aurora({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 40, damping: 20 });
  const springY = useSpring(y, { stiffness: 40, damping: 20 });

  const shiftX = useTransform(springX, [-0.5, 0.5], ["-4%", "4%"]);
  const shiftY = useTransform(springY, [-0.5, 0.5], ["-4%", "4%"]);
  const shiftX2 = useTransform(springX, [-0.5, 0.5], ["3%", "-3%"]);
  const shiftY2 = useTransform(springY, [-0.5, 0.5], ["3%", "-3%"]);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      className={cn("pointer-events-auto absolute inset-0 -z-10 overflow-hidden", className)}
      aria-hidden="true"
    >
      <motion.div
        className="animate-aurora absolute -left-1/4 -top-1/3 h-[42rem] w-[42rem] rounded-full opacity-70 blur-3xl"
        style={{
          x: shiftX,
          y: shiftY,
          background: "radial-gradient(circle, var(--gradient-from), transparent 65%)",
        }}
      />
      <motion.div
        className="animate-aurora absolute -right-1/4 top-0 h-[36rem] w-[36rem] rounded-full opacity-60 blur-3xl"
        style={{ x: shiftX2, y: shiftY2, animationDelay: "-8s", background: "radial-gradient(circle, var(--gradient-via), transparent 65%)" }}
      />
      <motion.div
        className="animate-aurora absolute bottom-[-10rem] left-1/3 h-[34rem] w-[34rem] rounded-full opacity-50 blur-3xl"
        style={{ x: shiftX, y: shiftY2, animationDelay: "-14s", background: "radial-gradient(circle, var(--gradient-to), transparent 65%)" }}
      />
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
