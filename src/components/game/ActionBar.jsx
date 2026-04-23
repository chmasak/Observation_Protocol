import React, { useState } from "react";
import { AlertTriangle, Square, ShieldAlert, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function ActionBar({ onReport, onTerminate, activeAnomalyCount, score }) {
  const [showTerminate, setShowTerminate] = useState(false);

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Report anomaly */}
      <Button
        onClick={onReport}
        variant="outline"
        className={`font-mono text-xs tracking-wider gap-2 border-accent/40 text-accent hover:bg-accent hover:text-accent-foreground ${
          activeAnomalyCount > 0 ? "animate-pulse" : ""
        }`}
      >
        <AlertTriangle className="w-3.5 h-3.5" />
        REPORT ANOMALY
      </Button>

      {/* Terminate */}
      <Button
        onClick={() => setShowTerminate(true)}
        variant="outline"
        className="font-mono text-xs tracking-wider gap-2 border-border text-muted-foreground hover:text-foreground"
      >
        <Square className="w-3.5 h-3.5" />
        TERMINATE
      </Button>

      {/* Score */}
      <div className="ml-auto flex items-center gap-2">
        <Eye className="w-3.5 h-3.5 text-primary" />
        <span className="font-mono text-xs text-muted-foreground">
          SCORE: <span className="text-foreground font-semibold">{score}</span>
        </span>
      </div>

      {/* Terminate confirmation */}
      <AlertDialog open={showTerminate} onOpenChange={setShowTerminate}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-mono text-foreground flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-accent" />
              Terminate Experiment?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-mono text-xs text-muted-foreground">
              Early termination will be logged in your permanent record.
              This action cannot be undone. Current observations will be preserved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-mono text-xs">Continue Observing</AlertDialogCancel>
            <AlertDialogAction
              onClick={onTerminate}
              className="font-mono text-xs bg-accent text-accent-foreground hover:bg-accent/80"
            >
              Confirm Termination
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}