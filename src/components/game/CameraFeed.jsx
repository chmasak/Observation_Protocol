import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { getCameraFeedDescription } from "@/lib/gameEngine";
import { Radio, AlertTriangle } from "lucide-react";

const STATIC_PATTERNS = [
  "░▒▓█▓▒░░▒▓█▓▒░░▒▓",
  "▓▒░░▒▓█▓▒░░▒▓█▓▒░",
  "█▓▒░░▒▓█▓▒░░▒▓█▓▒",
  "▒░░▒▓█▓▒░░▒▓█▓▒░░",
];

function NoiseOverlay({ intensity }) {
  if (intensity < 1) return null;
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20" style={{ mixBlendMode: "overlay" }}>
      <div className="font-mono text-xs text-foreground/20 whitespace-pre leading-none animate-pulse">
        {Array(8).fill(null).map((_, i) => (
          <div key={i}>{STATIC_PATTERNS[i % STATIC_PATTERNS.length].repeat(6)}</div>
        ))}
      </div>
    </div>
  );
}

export default function CameraFeed({ state, scenario, isActive }) {
  const feed = useMemo(
    () => getCameraFeedDescription(state, scenario, state.activeCamera),
    [state.activeCamera, state.elapsedTime, state.anomalyLevel]
  );

  const camera = scenario.cameras.find(c => c.id === state.activeCamera);
  const watchTime = state.cameraWatchTime[state.activeCamera] || 0;

  // Find relevant rule about time limit on this camera
  const timeRule = scenario.rules.find(
    r => r.type === "time_limit" && r.camera === state.activeCamera
  );
  const isNearLimit = timeRule && watchTime > timeRule.limit * 0.7;

  return (
    <div className={`relative bg-black border border-border overflow-hidden flex-1 min-h-[300px] ${state.uiCorrupted ? "crt-effect" : ""}`}>
      {/* Camera label */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        <Radio className={`w-3 h-3 ${feed.status === "anomaly" ? "text-accent animate-pulse" : "text-primary"}`} />
        <span className="font-mono text-xs text-primary">{camera?.label}</span>
      </div>

      {/* Recording indicator */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full ${feed.status === "anomaly" ? "bg-accent" : "bg-red-500"} animate-pulse`} />
        <span className="font-mono text-xs text-red-400">REC</span>
      </div>

      {/* Timestamp */}
      <div className="absolute bottom-3 left-3 z-10 font-mono text-xs text-muted-foreground">
        {new Date().toLocaleDateString()} — {new Date().toLocaleTimeString()} — T+{state.elapsedTime}s
      </div>

      {/* Watch time warning */}
      {isNearLimit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5"
        >
          <AlertTriangle className="w-3 h-3 text-accent" />
          <span className="font-mono text-xs text-accent">
            EXPOSURE: {watchTime}s
          </span>
        </motion.div>
      )}

      {/* Feed content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center px-8 max-w-md">
          {feed.status === "corrupted" ? (
            <motion.div
              animate={{ x: [0, -2, 2, -1, 0] }}
              transition={{ duration: 0.3, repeat: Infinity }}
            >
              <p className="font-mono text-lg text-accent glitch-text">{feed.text}</p>
              <p className="font-mono text-xs text-accent/60 mt-2">{feed.detail}</p>
            </motion.div>
          ) : feed.status === "anomaly" ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <p className="font-mono text-sm text-accent leading-relaxed">{feed.text}</p>
              <p className="font-mono text-xs text-accent/60 mt-3">{feed.detail}</p>
              <div className="mt-4 border border-accent/30 bg-accent/10 px-3 py-2 inline-block">
                <span className="font-mono text-xs text-accent">⚠ ANOMALY ON FEED</span>
              </div>
            </motion.div>
          ) : (
            <div>
              <p className="font-mono text-sm text-foreground/70 leading-relaxed">{feed.text}</p>
              <p className="font-mono text-xs text-muted-foreground mt-3">{feed.detail}</p>
            </div>
          )}
        </div>
      </div>

      {/* Noise overlay */}
      <NoiseOverlay intensity={state.anomalyLevel} />

      {/* Scanlines */}
      <div className="absolute inset-0 pointer-events-none scanline-overlay opacity-30" />

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.6) 100%)"
      }} />
    </div>
  );
}