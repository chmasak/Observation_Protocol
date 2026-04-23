import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { SCENARIOS } from "@/lib/gameEngine";
import { Shield, AlertTriangle, Eye, Target, XCircle, RotateCcw, Home, Coins } from "lucide-react";
import { saveSession, getAccount } from "@/lib/account";
import CognitiveAnalysis from "@/components/game/CognitiveAnalysis";

const OUTCOMES = {
  contained: {
    title: "EXPERIMENT CONTAINED",
    subtitle: "Anomaly successfully documented. Protocols maintained.",
    color: "text-primary",
    borderColor: "border-primary/30",
    bgColor: "bg-primary/5",
    icon: Shield,
    message: "Your observation was sufficient. The anomaly has been catalogued and the experiment concluded within acceptable parameters. Your record remains clean.",
  },
  failed: {
    title: "EXPERIMENT FAILED",
    subtitle: "Insufficient data. Protocols partially compromised.",
    color: "text-yellow-400",
    borderColor: "border-yellow-400/30",
    bgColor: "bg-yellow-400/5",
    icon: AlertTriangle,
    message: "Your observation was inadequate. Critical anomalies were missed or protocols were violated. The experiment has been flagged for review. You have been reassigned.",
  },
  compromised: {
    title: "OBSERVER COMPROMISED",
    subtitle: "You are no longer the observer.",
    color: "text-accent",
    borderColor: "border-accent/30",
    bgColor: "bg-accent/5",
    icon: Eye,
    message: "The boundary between observer and subject has collapsed. Your logs contain entries you did not write. Your reflection does not match your movements. The experiment continues, but you are no longer conducting it.",
  },
  abandoned: {
    title: "SESSION ABANDONED",
    subtitle: "You couldn't complete this one. Better luck next time.",
    color: "text-yellow-400",
    borderColor: "border-yellow-400/30",
    bgColor: "bg-yellow-400/5",
    icon: XCircle,
    message: "You chose to walk away before the experiment concluded. The anomalies remain unresolved. Your partial observations have been logged, but the record is incomplete. Return when you're ready to see it through.",
  },
};

export default function Outcome() {
  const urlParams = new URLSearchParams(window.location.search);
  const result = urlParams.get("result") || "failed";
  const score = parseInt(urlParams.get("score") || "0");
  const detected = parseInt(urlParams.get("detected") || "0");
  const missed = parseInt(urlParams.get("missed") || "0");
  const violations = parseInt(urlParams.get("violations") || "0");
  const scenarioId = urlParams.get("scenario");
  const isManuallyTerminated = urlParams.get("terminated") === "1";
  let cognitiveMetrics = null;
  try {
    const raw = urlParams.get("metrics");
    if (raw) cognitiveMetrics = JSON.parse(decodeURIComponent(raw));
  } catch {}

  const scenario = SCENARIOS.find(s => s.id === scenarioId);
  const outcome = isManuallyTerminated ? OUTCOMES.abandoned : (OUTCOMES[result] || OUTCOMES.failed);
  const Icon = outcome.icon;

  const [revealStep, setRevealStep] = useState(0);
  const [sessionSave, setSessionSave] = useState(null);

  useEffect(() => {
    const timers = [
      setTimeout(() => setRevealStep(1), 600),
      setTimeout(() => setRevealStep(2), 1400),
      setTimeout(() => setRevealStep(3), 2200),
      setTimeout(() => setRevealStep(4), 3200),
      setTimeout(() => setRevealStep(5), 4000),
    ];
    // Save to account if one exists
    const saved = saveSession({ score, result, scenarioId, detected, missed, violations });
    setSessionSave(saved);
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center">
      <div className="fixed inset-0 pointer-events-none scanline-overlay opacity-20" />

      {/* Corruption effect for compromised ending */}
      {result === "compromised" && (
        <div className="fixed inset-0 pointer-events-none crt-effect opacity-40" style={{
          background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(200,0,0,0.03) 3px, rgba(200,0,0,0.03) 6px)",
        }} />
      )}

      <div className="relative z-10 max-w-lg w-full px-6">
        {/* Outcome header */}
        {revealStep >= 1 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`border ${outcome.borderColor} ${outcome.bgColor} p-6 text-center mb-6`}
          >
            <Icon className={`w-10 h-10 ${outcome.color} mx-auto mb-3 ${result === "compromised" ? "animate-pulse" : ""}`} />
            <h1 className={`font-mono text-2xl font-bold ${outcome.color} ${result === "compromised" ? "glitch-text" : ""}`}>
              {outcome.title}
            </h1>
            <p className="font-mono text-xs text-muted-foreground mt-2">
              {outcome.subtitle}
            </p>
          </motion.div>
        )}

        {/* Stats */}
        {revealStep >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border border-border bg-card p-5 mb-6"
          >
            <span className="font-mono text-xs text-primary tracking-widest uppercase font-semibold block mb-4">
              Session Report — {scenario?.codename || "UNKNOWN"}
            </span>

            <div className="grid grid-cols-2 gap-4">
              <div className="border border-border p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Target className="w-3 h-3 text-primary" />
                  <span className="font-mono text-xs text-muted-foreground">Detected</span>
                </div>
                <span className="font-mono text-xl font-bold text-primary">{detected}</span>
              </div>
              <div className="border border-border p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <XCircle className="w-3 h-3 text-accent" />
                  <span className="font-mono text-xs text-muted-foreground">Missed</span>
                </div>
                <span className="font-mono text-xl font-bold text-accent">{missed}</span>
              </div>
              <div className="border border-border p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-3 h-3 text-yellow-400" />
                  <span className="font-mono text-xs text-muted-foreground">Violations</span>
                </div>
                <span className="font-mono text-xl font-bold text-yellow-400">{violations}</span>
              </div>
              <div className="border border-border p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Eye className="w-3 h-3 text-foreground" />
                  <span className="font-mono text-xs text-muted-foreground">Score</span>
                </div>
                <span className="font-mono text-xl font-bold text-foreground">{score}</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Cognitive Analysis */}
        {revealStep >= 3 && cognitiveMetrics && (
          <CognitiveAnalysis
            metrics={cognitiveMetrics}
            detected={detected}
            missed={missed}
            violations={violations}
          />
        )}

        {/* Message */}
        {revealStep >= 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border border-border bg-card p-5 mb-6"
          >
            <p className={`font-mono text-xs leading-relaxed ${result === "compromised" ? "text-accent/80" : "text-muted-foreground"}`}>
              {outcome.message}
            </p>
          </motion.div>
        )}

        {/* Account reward */}
        {revealStep >= 5 && sessionSave && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border border-yellow-500/30 bg-yellow-500/5 p-4 mb-4 flex items-center gap-4"
          >
            <Coins className="w-5 h-5 text-yellow-500 shrink-0" />
            <div>
              <span className="font-mono text-xs text-yellow-400 font-semibold">
                +{sessionSave.coinsEarned} coins earned
                {sessionSave.hintEarned > 0 ? " · +1 hint unlocked" : ""}
              </span>
              <div className="font-mono text-[10px] text-muted-foreground mt-0.5">
                Account total: {sessionSave.updatedAccount.totalScore} pts · {sessionSave.updatedAccount.coins} coins · {sessionSave.updatedAccount.hints} hints
              </div>
            </div>
          </motion.div>
        )}

        {/* Actions */}
        {revealStep >= 5 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 justify-center"
          >
            <Link to="/experiments">
              <button className="font-mono text-xs tracking-widest uppercase px-6 py-3 border border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground transition-all flex items-center gap-2">
                <RotateCcw className="w-3.5 h-3.5" />
                New Experiment
              </button>
            </Link>
            <Link to="/">
              <button className="font-mono text-xs tracking-widest uppercase px-6 py-3 border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-all flex items-center gap-2">
                <Home className="w-3.5 h-3.5" />
                Main Menu
              </button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}