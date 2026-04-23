import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { SCENARIOS } from "@/lib/gameEngine";
import { ChevronRight, ArrowLeft, Lock, Radio, FlaskConical } from "lucide-react";

function ScenarioCard({ scenario, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.15 }}
    >
      <Link to={`/setup/${scenario.id}`}>
        <div className="group border border-border hover:border-primary/40 bg-card hover:bg-secondary/50 transition-all duration-300 p-6 cursor-pointer">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="font-mono text-xs text-primary tracking-widest mb-1">
                {scenario.codename}
              </div>
              <h3 className="font-mono text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                {scenario.title}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-accent border border-accent/30 bg-accent/5 px-2 py-0.5">
                {scenario.classification}
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
          </div>

          <p className="font-mono text-xs text-muted-foreground leading-relaxed mb-4">
            {scenario.briefing.substring(0, 180)}...
          </p>

          <div className="flex items-center gap-6 font-mono text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Radio className="w-3 h-3" />
              {scenario.cameras.length} cameras
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-3 h-3" />
              {scenario.rules.length} protocols
            </span>
            <span className="flex items-center gap-1.5">
              <FlaskConical className="w-3 h-3" />
              {scenario.phases.length} phases
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function ExperimentSelect() {
  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed inset-0 pointer-events-none scanline-overlay opacity-20" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground font-mono text-xs mb-8 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          EXIT SESSION
        </Link>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="font-mono text-2xl font-bold text-foreground mb-1">
            Select Experiment
          </h1>
          <p className="font-mono text-xs text-muted-foreground mb-8">
            Choose a registered urban anomaly for observation. All experiments are monitored.
          </p>
        </motion.div>

        <div className="space-y-4">
          {SCENARIOS.map((scenario, i) => (
            <ScenarioCard key={scenario.id} scenario={scenario} index={i} />
          ))}
        </div>

        <div className="mt-8 border-t border-border pt-4">
          <p className="font-mono text-xs text-muted-foreground text-center">
            ⚠ All observation sessions are recorded. Anomalous researcher behavior will be flagged.
          </p>
        </div>
      </div>
    </div>
  );
}