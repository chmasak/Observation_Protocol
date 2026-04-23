import React, { useState } from "react";
import { Lightbulb, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getAccount, useHint as consumeHint } from "@/lib/account";

// Per-scenario hints
const SCENARIO_HINTS = {
  mirror_ritual: [
    "The reflection on CAM-A sometimes moves independently — watch for micro-delays in its gestures.",
    "CAM-D may show your own feed corrupted. Don't ignore it even if it seems like a glitch.",
    "Rules conflict: you don't have to switch away from an anomaly AND stay on CAM-A. Prioritize the anomaly.",
    "Peripheral shadows appear briefly on CAM-C — keep an eye on the thumbnail grid.",
  ],
  corridor_loop: [
    "The subject passing the same camera twice without turning around is always a real anomaly.",
    "CAM-D (exterior) not showing the corridor structure is a valid reportable anomaly.",
    "Rules conflict: switching every 20s vs. not switching in Phase 3 — stop switching when Phase 3 begins.",
    "Check CAM-B carefully — spatial anomalies appear there first.",
  ],
  empty_room: [
    "Any object, shape, or shadow in the room that wasn't there before is reportable.",
    "The face on CAM-C is one of the hardest anomalies — switch to ceiling cam periodically.",
    "Rules conflict: cycle all cameras vs. don't switch mid-event — finish the anomaly report first, then cycle.",
    "Pixel artifacts and 'compression errors' in the log are NOT real anomalies — don't report them.",
  ],
};

export default function HintButton({ scenarioId, onHintUsed }) {
  const [account, setAccount] = useState(() => getAccount());
  const [showHint, setShowHint] = useState(false);
  const [currentHint, setCurrentHint] = useState(null);
  const [hintIndex, setHintIndex] = useState(0);

  if (!account || account.hints <= 0) return null;

  const hints = SCENARIO_HINTS[scenarioId] || [];

  const handleUseHint = () => {
    if (account.hints <= 0) return;
    const hint = hints[hintIndex % hints.length];
    const updated = consumeHint(account);
    if (updated) {
      setAccount(updated);
      setCurrentHint(hint);
      setHintIndex(i => i + 1);
      setShowHint(true);
      onHintUsed?.();
    }
  };

  return (
    <>
      <button
        onClick={handleUseHint}
        className="flex items-center gap-1.5 font-mono text-xs px-2.5 py-1.5 border border-primary/30 text-primary hover:bg-primary/10 transition-all"
        title={`Use hint (${account.hints} remaining)`}
      >
        <Lightbulb className="w-3.5 h-3.5" />
        <span className="hidden md:inline">HINT</span>
        <span className="font-bold">{account.hints}</span>
      </button>

      <AnimatePresence>
        {showHint && currentHint && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/70"
            onClick={() => setShowHint(false)}
          >
            <motion.div
              className="bg-card border border-primary/40 p-6 max-w-sm mx-4 relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-4 h-4 text-primary" />
                <span className="font-mono text-xs text-primary tracking-wider">OBSERVER HINT</span>
                <button onClick={() => setShowHint(false)} className="ml-auto">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
              <p className="font-mono text-xs text-foreground/90 leading-relaxed">{currentHint}</p>
              <div className="mt-4 font-mono text-[10px] text-muted-foreground">{account.hints} hints remaining</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}