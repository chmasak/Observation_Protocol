import React from "react";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

export default function ProtocolPanel({ rules, violations, conflictingRuleIds = [] }) {
  const violatedRuleIds = new Set(violations.map(v => v.ruleId));

  return (
    <div className="border border-border bg-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="w-3.5 h-3.5 text-accent" />
        <span className="font-mono text-xs text-accent tracking-widest uppercase font-semibold">
          Active Protocols
        </span>
      </div>

      <ul className="space-y-2">
        {rules.map((rule) => {
          const isViolated = violatedRuleIds.has(rule.id);
          const isConflicting = conflictingRuleIds.includes(rule.id);
          return (
            <li
              key={rule.id}
              className={`font-mono text-xs flex items-start gap-2 py-1 rounded
                ${isViolated ? "text-accent/80 line-through" : isConflicting ? "text-yellow-400/90" : "text-foreground/80"}
              `}
            >
              {isViolated ? (
                <XCircle className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
              ) : isConflicting ? (
                <AlertTriangle className="w-3.5 h-3.5 text-yellow-400 shrink-0 mt-0.5" />
              ) : (