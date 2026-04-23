import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { getCameraFeedDescription } from "@/lib/gameEngine";
import { Radio, AlertTriangle, Clock, Zap } from "lucide-react";

const STATIC_PATTERNS = [
  "░▒▓█▓▒░░▒▓█▓▒░░▒▓",
  "▓▒░░▒▓█▓▒░░▒▓█▓▒░",
  "█▓▒░░▒▓█▓▒░░▒▓█▓▒",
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

export default function FocusedFeed({ state, scenario, cameraId, feedDelay, isLooped }) {
  const feed = getCameraFeedDescription(state, scenario, cameraId);
  const camera = scenario.cameras.find(c => c.id === cameraId);
  const watchTime = state.cameraWatchTime[cameraId] || 0;
  const hasRealAnomaly = state.activeAnomalies.some(a => a.camera === cameraId && !a.detected);
  const hasFakeAnomaly = state.fakeAnomalies?.some(a => a.camera === cameraId);

  const timeRule = scenario.rules.find(r => r.type === "time_limit" && r.camera === cameraId);
  const isNearLimit = timeRule && watchTime > timeRule.limit * 0.7;
  const timeWindow = state.anomalyTimeWindows?.[cameraId];

  const renderContent = () => {
    if (isLooped) {
      return (
        <div className="text-center px-8 max-w-md">
          <p className="font-mono text-sm text-orange-400/80 leading-relaxed">{feed.text}</p>
          <p className="font-mono text-xs text-orange-300/40 mt-3">[FEED IS LOOPING — TIMESTAMP UNRELIABLE]</p>
        </div>
      );
    }
    if (feedDelay > 0) {
      return (
        <div className="text-center px-8 max-w-md">
          <p className="font-mono text-sm text-yellow-400/70 leading-relaxed">{feed.text}</p>
          <p className="font-mono text-xs text-yellow-300/40 mt-3">[SIGNAL DELAY: ~{feedDelay}s — FEED NOT REAL-TIME]</p>
        </div>
      );
    }
    if (feed.status === "corrupted") {
      return (
        <motion.div animate={{ x: [0, -2, 2, -1, 0] }} transition={{ duration: 0.3, repeat: Infinity }} className="text-center px-8">
          <p className="font-mono text-lg text-accent glitch-text">{feed.text}</p>
          <p className="font-mono text-xs text-accent/60 mt-2">{feed.detail}</p>
        </motion.div>
      );
    }
    if (hasRealAnomaly) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-center px-8 max-w-md"
        >
          <p className="font-mono text-sm text-accent leading-relaxed">{feed.text}</p>
          <p className="font-mono text-xs text-accent/60 mt-3">{feed.detail}</p>
          <div className="mt-4 border border-accent/30 bg-accent/10 px-3 py-2 inline-block">
            <span className="font-mono text-xs text-accent">⚠ ANOMALY DETECTED ON FEED</span>
          </div>
          {timeWindow !== undefined && (
            <div className="mt-2 border border-accent/60 bg-accent/20 px-3 py-2 inline-block">
              <span className="font-mono text-xs text-accent font-bold">
                REPORT WITHIN: {timeWindow}s
              </span>
            </div>
          )}
        </motion.div>
      );
    }
    if (hasFakeAnomaly) {
      return (
        <motion.div
          animate={{ opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-center px-8 max-w-md"
        >
          <p className="font-mono text-sm text-yellow-400/70 leading-relaxed">{feed.text}</p>
          <div className="mt-4 border border-yellow-500/30 bg-yellow-500/5 px-3 py-2 inline-block">
            <span className="font-mono text-xs text-yellow-400/80">⚠ SENSOR FLUCTUATION</span>
          </div>
        </motion.div>
      );
    }
    return (
      <div className="text-center px-8 max-w-md">
        <p className="font-mono text-sm text-foreground/70 leading-relaxed">{feed.text}</p>
        <p className="font-mono text-xs text-muted-foreground mt-3">{feed.detail || camera?.position}</p>
      </div>
    );
  };

  return (
    <div className={`relative bg-black border border-border overflow-hidden flex-1 min-h-0 ${state.uiCorrupted ? "crt-effect" : ""}`}>
      {/* Camera label */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
        <Radio className={`w-3 h-3 ${hasRealAnomaly ? "text-accent animate-pulse" : "text-primary"}`} />
        <span className="font-mono text-xs text-primary">{camera?.label}</span>
        {feedDelay > 0 && (
          <span className="font-mono text-[9px] text-yellow-500/70 flex items-center gap-0.5">
            <Clock className="w-2.5 h-2.5" /> DELAYED
          </span>
        )}
        {isLooped && (
          <span className="font-mono text-[9px] text-orange-400 flex items-center gap-0.5">
            <Zap className="w-2.5 h-2.5" /> LOOP
          </span>
        )}
      </div>

      {/* REC */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full ${hasRealAnomaly ? "bg-accent" : "bg-red-500"} animate-pulse`} />
        <span className="font-mono text-xs text-red-400">REC</span>
      </div>

      {/* Timestamp */}
      <div className="absolute bottom-3 left-3 z-10 font-mono text-xs text-muted-foreground">
        T+{state.elapsedTime}s
        {feedDelay > 0 && <span className="text-yellow-500/50"> (feed: T+{Math.max(0, state.elapsedTime - feedDelay)}s)</span>}
      </div>

      {/* Watch time warning */}
      {isNearLimit && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3 text-accent" />
          <span className="font-mono text-xs text-accent">EXPOSURE: {watchTime}s</span>
        </motion.div>
      )}

      {/* Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {renderContent()}
      </div>

      {/* Noise */}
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