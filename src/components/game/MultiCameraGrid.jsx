import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { getCameraFeedDescription } from "@/lib/gameEngine";
import { Radio, AlertTriangle, Clock, Zap } from "lucide-react";

const STATIC_CHARS = "░▒▓█▓▒░▓▒░▒▓";

function MiniNoise({ intensity }) {
  if (intensity < 1) return null;
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10" style={{ mixBlendMode: "overlay" }}>
      <div className="font-mono text-[7px] text-foreground/20 whitespace-pre leading-none">
        {Array(6).fill(null).map((_, i) => (
          <div key={i}>{STATIC_CHARS.repeat(10)}</div>
        ))}
      </div>
    </div>
  );
}

function PeripheralEvent({ event }) {
  if (!event) return null;
  const positions = [
    "top-1 left-1", "top-1 right-1", "bottom-6 left-1", "bottom-6 right-1",
  ];
  const pos = positions[Math.floor(Math.random() * positions.length)];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.7, 0] }}
      transition={{ duration: 1.5, times: [0, 0.3, 1] }}
      className={`absolute ${pos} pointer-events-none`}
    >
      <div className="w-2 h-2 bg-accent/60 rounded-full blur-[1px]" />
    </motion.div>
  );
}

function FeedLabel({ camera, status, delay, isLooped, uiCorrupted, cameras, camIndex }) {
  // At high corruption levels, labels may swap
  const displayLabel = uiCorrupted && Math.random() < 0.15
    ? cameras[(camIndex + 1) % cameras.length].label
    : camera.label;
  return (
    <div className="absolute top-1.5 left-1.5 z-10 flex items-center gap-1">
      <Radio className={`w-2.5 h-2.5 ${status === "anomaly" ? "text-accent animate-pulse" : "text-primary"}`} />
      <span className="font-mono text-[9px] text-primary opacity-90">{displayLabel.split(":")[0]}</span>
      {delay > 0 && (
        <span className="font-mono text-[8px] text-yellow-500/70 flex items-center gap-0.5">
          <Clock className="w-2 h-2" />~{delay}s
        </span>
      )}
      {isLooped && (
        <span className="font-mono text-[8px] text-orange-400/70 flex items-center gap-0.5">
          <Zap className="w-2 h-2" />LOOP
        </span>
      )}
    </div>
  );
}

export default function MultiCameraGrid({ state, scenario, focusedCamera, onFocus, feedDelays, loopedCameras, peripheralEvents }) {
  const cameras = scenario.cameras;

  return (
    <div className="grid grid-cols-2 gap-1 h-full bg-black p-1">
      {cameras.map((camera, camIndex) => {
        const isFocused = camera.id === focusedCamera;
        // For delayed cameras, show an older state
        const delay = feedDelays[camera.id] || 0;
        const isLooped = loopedCameras.has(camera.id);

        const feed = getCameraFeedDescription(state, scenario, camera.id);
        const hasAnomaly = state.activeAnomalies.some(a => a.camera === camera.id && !a.detected);
        const hasFakeAnomaly = state.fakeAnomalies?.some(a => a.camera === camera.id);
        const showAnomaly = hasAnomaly || hasFakeAnomaly;
        const peripheral = peripheralEvents[camera.id];

        return (
          <motion.div
            key={camera.id}
            onClick={() => onFocus(camera.id)}
            className={`relative bg-black border cursor-pointer overflow-hidden transition-all duration-200
              ${isFocused ? "border-primary/60" : showAnomaly ? "border-accent/40" : "border-border/30"}
              ${isFocused ? "col-span-1" : ""}
            `}
            style={{ minHeight: "0" }}
            whileHover={{ borderColor: "hsl(var(--primary) / 0.4)" }}
          >
            {/* Content */}
            <div className="absolute inset-0 flex items-center justify-center p-2">
              {isLooped ? (
                <div className="text-center">
                  <p className="font-mono text-[9px] text-orange-400/70 leading-relaxed">
                    {feed.text}
                  </p>
                  <p className="font-mono text-[8px] text-orange-300/40 mt-1">[FEED LOOPING]</p>
                </div>
              ) : delay > 0 ? (
                <div className="text-center">
                  <p className="font-mono text-[9px] text-yellow-400/60 leading-relaxed">
                    {feed.text}
                  </p>
                  <p className="font-mono text-[8px] text-yellow-300/30 mt-1">[DELAYED -{delay}s]</p>
                </div>
              ) : feed.status === "anomaly" || hasFakeAnomaly ? (
                <motion.div
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-center"
                >
                  <p className={`font-mono text-[9px] leading-relaxed ${hasAnomaly ? "text-accent" : "text-yellow-400/80"}`}>
                    {hasAnomaly ? feed.text : "Sensor fluctuation detected"}
                  </p>
                  {hasAnomaly && (
                    <div className="mt-1 border border-accent/30 bg-accent/10 px-1.5 py-0.5 inline-block">
                      <span className="font-mono text-[8px] text-accent">⚠ ANOMALY</span>
                    </div>
                  )}
                  {hasFakeAnomaly && !hasAnomaly && (
                    <div className="mt-1 border border-yellow-500/30 bg-yellow-500/5 px-1.5 py-0.5 inline-block">
                      <span className="font-mono text-[8px] text-yellow-400/80">⚠ GLITCH</span>
                    </div>
                  )}
                </motion.div>
              ) : feed.status === "corrupted" ? (
                <motion.p
                  animate={{ x: [0, -1, 1, 0] }}
                  transition={{ duration: 0.4, repeat: Infinity }}
                  className="font-mono text-[9px] text-accent"
                >
                  SIGNAL LOST
                </motion.p>
              ) : (
                <p className="font-mono text-[9px] text-foreground/40 leading-relaxed text-center">
                  {feed.text}
                </p>
              )}
            </div>

            {/* Camera label */}
            <FeedLabel
              camera={camera}
              status={feed.status}
              delay={delay}
              isLooped={isLooped}
              uiCorrupted={state.uiCorrupted}
              cameras={cameras}
              camIndex={camIndex}
            />

            {/* REC dot */}
            <div className="absolute top-1.5 right-1.5 z-10 flex items-center gap-1">
              <div className={`w-1.5 h-1.5 rounded-full ${showAnomaly ? "bg-accent" : "bg-red-500"} animate-pulse`} />
            </div>

            {/* Peripheral event flash */}
            {peripheral && <PeripheralEvent event={peripheral} />}

            {/* Anomaly indicator on non-focused feed */}
            {!isFocused && hasAnomaly && (
              <motion.div
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="absolute inset-0 border border-accent/20 pointer-events-none"
              />
            )}

            {/* Time pressure overlay */}
            {hasAnomaly && state.anomalyTimeWindows?.[camera.id] !== undefined && (
              <div className="absolute bottom-1 right-1 z-10">
                <span className="font-mono text-[8px] text-accent font-bold">
                  {state.anomalyTimeWindows[camera.id]}s
                </span>
              </div>
            )}

            {/* Focused indicator */}
            {isFocused && (
              <div className="absolute bottom-1 left-1 z-10">
                <span className="font-mono text-[8px] text-primary/60">FOCUSED</span>
              </div>
            )}

            {/* Noise overlay */}
            <MiniNoise intensity={state.anomalyLevel} />

            {/* Scanlines */}
            <div className="absolute inset-0 pointer-events-none scanline-overlay opacity-20" />

            {/* Vignette */}
            <div className="absolute inset-0 pointer-events-none" style={{
              background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.7) 100%)"
            }} />
          </motion.div>
        );
      })}
    </div>
  );
}