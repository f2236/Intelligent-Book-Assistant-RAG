import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};

const word = {
  hidden: { opacity: 0, y: "0.6em", rotateX: 40 },
  show: { opacity: 1, y: "0em", rotateX: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export function AnimatedHeadline({
  text,
  className,
  highlightLast = 0,
}: {
  text: string;
  className?: string;
  highlightLast?: number;
}) {
  const words = text.split(" ");

  return (
    <motion.h1
      initial="hidden"
      animate="show"
      variants={container}
      className={cn("font-serif", className)}
      style={{ perspective: 600 }}
    >
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
          <motion.span
            variants={word}
            className={cn("inline-block", i >= words.length - highlightLast && "text-gradient")}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </motion.h1>
  );
}
