import React from "react";
import { Radio } from "lucide-react";

export default function CameraSwitcher({ cameras, activeCamera, onSwitch, activeAnomalies }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {cameras.map(cam => {
        const isActive = cam.id === activeCamera;
        const hasAnomaly = activeAnomalies.some(a => a.camera === cam.id && !a.detected);

        return (
          <button
            key={cam.id}
            onClick={() => onSwitch(cam.id)}
            className={`
              font-mono text-xs px-3 py-2 border transition-all duration-200 flex items-center gap-1.5
              ${isActive
                ? "border-primary bg-primary/10 text-primary"
                : hasAnomaly
                  ? "border-accent/40 bg-accent/5 text-accent hover:bg-accent/10"
                  : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/30"
              }
            `}
          >
            <Radio className={`w-3 h-3 ${hasAnomaly ? "animate-pulse" : ""}`} />
            <span className="hidden md:inline">{cam.label.split(":")[0]}</span>
            <span className="md:hidden">{cam.id.replace("cam_", "").toUpperCase()}</span>
          </button>
        );
      })}
    </div>
  );
}