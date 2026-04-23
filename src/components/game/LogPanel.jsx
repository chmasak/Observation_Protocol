import React, { useRef, useEffect } from "react";
import { getCorruptedLogs } from "@/lib/gameEngine";
import { FileText } from "lucide-react";

const LOG_COLORS = {
  normal: "text-foreground/70",
  anomaly: "text-accent",
  violation: "text-accent",
  detection: "text-primary",
  missed: "text-orange-400",
  false_report: "text-yellow-400",
  contradiction: "text-purple-400",
};

export default function LogPanel({ logs, anomalyLevel }) {
  const scrollRef = useRef(null);
  const displayLogs = getCorruptedLogs(logs, anomalyLevel);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayLogs.length]);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  return (
    <div className="border border-border bg-card flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border">
        <FileText className="w-3.5 h-3.5 text-primary" />
        <span className="font-mono text-xs text-primary tracking-widest uppercase font-semibold">
          Observation Log
        </span>
        <span className="font-mono text-xs text-muted-foreground ml-auto">
          {logs.length} entries
        </span>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-2 max-h-[200px] md:max-h-[300px] space-y-1"
      >
        {displayLogs.length === 0 ? (
          <p className="font-mono text-xs text-muted-foreground py-4 text-center">
            Awaiting observation data...
          </p>
        ) : (
          displayLogs.map((log, i) => (
            <div
              key={i}
              className={`font-mono text-xs leading-relaxed ${
                log.corrupted ? "glitch-text" : ""
              } ${LOG_COLORS[log.type] || "text-foreground/70"}`}
            >
              <span className="text-muted-foreground mr-2">[{formatTime(log.time)}]</span>
              {log.message}
            </div>
          ))
        )}
      </div>
    </div>
  );
}