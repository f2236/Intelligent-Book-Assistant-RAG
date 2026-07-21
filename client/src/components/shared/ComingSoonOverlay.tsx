import { AnimatePresence, motion } from "framer-motion";
import { Rocket, X } from "lucide-react";
import { useComingSoonStore } from "@/store/comingSoonStore";
import { Button } from "@/components/ui/button";

export function ComingSoonOverlay() {
  const { isOpen, feature, description, eta, close } = useComingSoonStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="glass-strong relative w-full max-w-sm overflow-hidden rounded-2xl p-8 text-center shadow-2xl"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={close}
              className="absolute right-4 top-4 rounded-lg p-1 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <motion.div
              className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-brand shadow-lg shadow-primary/30"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Rocket className="h-7 w-7 text-primary-foreground" />
            </motion.div>

            <h3 className="text-lg font-semibold">{feature}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {description || "This feature is still in development. We're polishing the experience before it ships."}
            </p>
            {eta && (
              <p className="mt-3 text-xs font-medium uppercase tracking-wide text-primary">Expected: {eta}</p>
            )}

            <Button className="mt-6 w-full" onClick={close}>
              Got it
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
