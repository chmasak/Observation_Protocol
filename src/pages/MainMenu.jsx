import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Eye, AlertTriangle } from "lucide-react";
import AccountPanel from "@/components/game/AccountPanel";
import { getAccount, getRank } from "@/lib/account";

const GLITCH_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*";

function GlitchText({ text, className }) {
  const [display, setDisplay] = useState(text);
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.08) {
        setIsGlitching(true);
        const arr = text.split("");
        const idx = Math.floor(Math.random() * arr.length);
        arr[idx] = GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        setDisplay(arr.join(""));
        setTimeout(() => {
          setDisplay(text);
          setIsGlitching(false);
        }, 100);
      }
    }, 200);
    return () => clearInterval(interval);
  }, [text]);

  return <span className={`${className} ${isGlitching ? "text-accent" : ""}`}>{display}</span>;
}

export default function MainMenu() {
  const [bootSequence, setBootSequence] = useState(0);
  const [account, setAccount] = useState(() => getAccount());
  const rank = account ? getRank(account.totalScore) : null;

  useEffect(() => {
    const timers = [
      setTimeout(() => setBootSequence(1), 500),
      setTimeout(() => setBootSequence(2), 1200),
      setTimeout(() => setBootSequence(3), 2000),
      setTimeout(() => setBootSequence(4), 2800),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      {/* Account panel top-right */}
      <div className="fixed top-4 right-4 z-20">
        <AccountPanel onAccountChange={setAccount} />
      </div>

      {/* Scanline overlay */}
      <div className="fixed inset-0 pointer-events-none scanline-overlay opacity-40" />

      {/* Background grid */}
      <div className="fixed inset-0 opacity-5" style={{
        backgroundImage: "linear-gradient(hsl(var(--primary) / 0.3) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary) / 0.3) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative z-10 text-center max-w-2xl px-6"
      >
        {/* Classification header */}
        {bootSequence >= 1 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="inline-flex items-center gap-2 border border-accent/30 bg-accent/5 px-4 py-1.5 rounded-sm">
              <AlertTriangle className="w-3.5 h-3.5 text-accent" />
              <span className="font-mono text-xs text-accent tracking-widest uppercase">
                Classified — Level 5 Clearance Required
              </span>
            </div>
          </motion.div>
        )}

        {/* Title */}
        {bootSequence >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="mb-4"
          >
            <h1 className="font-mono text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight">
              <GlitchText text="OBSERVATION" className="block" />
              <span className="block text-primary mt-1">PROTOCOL</span>
            </h1>
            <p className="font-mono text-sm text-muted-foreground mt-4 tracking-widest uppercase">
              Urban Anomalies Division
            </p>
          </motion.div>
        )}

        {/* Description */}
        {bootSequence >= 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-12"
          >
            <p className="font-mono text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
              You have been assigned as an observation researcher.
              Your role is to monitor, document, and report.
              Follow all protocols. Do not deviate.
            </p>
          </motion.div>
        )}

        {/* Account stats (if logged in) */}
        {bootSequence >= 3 && account && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 inline-flex items-center gap-5 border border-border bg-card/60 px-5 py-3"
          >
            <div className="text-center">
              <div className={`font-mono text-xs ${rank.color}`}>{rank.label}</div>
              <div className="font-mono text-[10px] text-muted-foreground">{account.username}</div>
            </div>
            <div className="w-px h-6 bg-border" />
            <div className="font-mono text-xs text-foreground">
              <span className="text-muted-foreground">TOTAL </span>{account.totalScore}
            </div>
            <div className="font-mono text-xs text-yellow-500">
              ◈ {account.coins} coins
            </div>
            <div className="font-mono text-xs text-primary">
              ⊙ {account.hints} hints
            </div>
          </motion.div>
        )}

        {/* Start button */}
        {bootSequence >= 4 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Link to="/experiments">
              <button className="group relative font-mono text-sm tracking-widest uppercase px-12 py-4 border border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                <span className="relative z-10 flex items-center gap-3 justify-center">
                  <Eye className="w-4 h-4" />
                  Begin Session
                </span>
                <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary transition-all duration-300" />
              </button>
            </Link>

            <div className="flex items-center justify-center gap-6 pt-6">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Shield className="w-3.5 h-3.5" />
                <span className="font-mono text-xs">Secure Connection</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-xs text-muted-foreground">
                Session #{Math.floor(Math.random() * 9000 + 1000)}
              </span>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}