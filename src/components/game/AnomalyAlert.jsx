import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle } from "lucide-react";

export default function AnomalyAlert({ activeAnomalies, anomalyLevel }) {
  const undetected = activeAnomalies.filter(a => !a.detected);
  if (undetected.length === 0) return null;

  // Group by camera
  const camerasWithAnomalies = [...new Set(undetected.map(a => a.camera))];
  const multiple = camerasWithAnomalies.length > 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: [0.85, 1, 0.85] }}
        transition={{ duration: multiple ? 0.8 : 1.5, repeat: Infinity }}
        className={`border px-4 py-2 flex items-center gap-3 ${
          multiple
            ? "border-accent/60 bg-accent/15"
            : "border-accent/40 bg-accent/10"
        }`}
      >
        <AlertTriangle className={`w-4 h-4 text-accent ${multiple ? "animate-ping" : "animate-pulse"}`} />
        <span className="font-mono text-xs text-accent">
          {multiple
            ? `${undetected.length} SIMULTANEOUS ANOMALIES — FEEDS: ${camerasWithAnomalies.map(c => c.replace("cam_", "").toUpperCase()).join(", ")}`
            : `ANOMALY ON ${camerasWithAnomalies[0]?.replace("cam_", "CAM-").toUpperCase()} — REPORT IMMEDIATELY`
          }
        </span>
        {multiple && (
          <span className="font-mono text-[10px] text-accent/60 ml-auto">PRIORITIZE</span>
        )}
      </motion.div>
    </AnimatePresence>
  );
}