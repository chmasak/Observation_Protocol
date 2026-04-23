import React from "react";
import { Shield, AlertTriangle, Eye, Activity, Clock } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function StatusBar({ state, scenario, currentPhaseName }) {
  const anomalyColors = ["text-primary", "text-yellow-400", "text-orange-400", "text-accent", "text-accent"];
  const anomalyLabels = ["STABLE", "MINOR", "MODERATE", "SEVERE", "CRITICAL"];

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  return (
    <div className="bg-card border-b border-border px-4 py-2 flex flex-wrap items-center gap-4 md:gap-6 font-mono text-xs">
      {/* Time */}
      <div className="flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-foreground font-semibold">{formatTime(state.elapsedTime)}</span>
        <span className="text-muted-foreground">/ {formatTime(state.totalDuration)}</span>
      </div>

      {/* Phase */}
      <div className="flex items-center gap-1.5">
        <Activity className="w-3.5 h-3.5 text-primary" />
        <span className="text-primary">PHASE {state.currentPhase}</span>
        <span className="text-muted-foreground hidden md:inline">— {currentPhaseName}</span>
      </div>

      {/* Anomaly Level */}
      <div className="flex items-center gap-1.5">
        <AlertTriangle className={`w-3.5 h-3.5 ${anomalyColors[state.anomalyLevel]}`} />
        <span className={anomalyColors[state.anomalyLevel]}>
          {anomalyLabels[state.anomalyLevel]}
        </span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* System Stability */}
      <div className="flex items-center gap-2 min-w-[120px]">
        <Shield className="w-3.5 h-3.5 text-primary" />
        <span className="text-muted-foreground hidden md:inline">SYS</span>
        <Progress value={state.systemStability} className="h-1.5 w-16 bg-secondary" />
        <span className={state.systemStability < 30 ? "text-accent" : "text-foreground"}>
          {state.systemStability}%
        </span>
      </div>

      {/* Observer Risk */}
      <div className="flex items-center gap-2 min-w-[120px]">
        <Eye className="w-3.5 h-3.5 text-accent" />
        <span className="text-muted-foreground hidden md:inline">RISK</span>
        <Progress value={state.observerRisk} className="h-1.5 w-16 bg-secondary" />
        <span className={state.observerRisk > 60 ? "text-accent" : "text-foreground"}>
          {state.observerRisk}%
        </span>
      </div>
    </div>
  );
}