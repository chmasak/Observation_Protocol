import React from "react";
import { motion } from "framer-motion";
import { Siren } from "lucide-react";

export default function ConflictingRuleWarning({ rules }) {
  if (!rules || rules.length < 2) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-accent/10 border-b border-accent/30 px-4 py-2 flex items-center gap-3"
    >
      <Siren className="w-3.5 h-3.5 text-accent shrink-0 animate-pulse" />
      <span className="font-mono text-xs text-accent">
        PROTOCOL CONFLICT ACTIVE:
      </span>
      <span className="font-mono text-xs text-accent/70">
        {rules[0].text.split(" ").slice(0, 6).join(" ")}...
        <span className="mx-2 text-accent">vs</span>
        {rules[1].text.split(" ").slice(0, 6).join(" ")}...
      </span>
      <span className="font-mono text-xs text-muted-foreground ml-auto">Choose which rule to break.</span>
    </motion.div>
  );
}