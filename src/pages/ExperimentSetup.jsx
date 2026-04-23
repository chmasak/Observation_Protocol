import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { SCENARIOS } from "@/lib/gameEngine";
import { ArrowLeft, Play, Thermometer, Sun, Clock, AlertTriangle, Shield, Gauge } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

export default function ExperimentSetup() {
  const urlParams = new URLSearchParams(window.location.search);
  const pathParts = window.location.pathname.split("/");
  const scenarioId = pathParts[pathParts.length - 1];
  const scenario = SCENARIOS.find(s => s.id === scenarioId);
  const navigate = useNavigate();

  const [difficulty, setDifficulty] = useState("medium");
  const [params, setParams] = useState({
    lighting: scenario?.parameters.lighting.default || "fluorescent",
    temperature: scenario?.parameters.temperature.default || 20,
    duration: scenario?.parameters.duration.default || "standard",
  });

  if (!scenario) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="font-mono text-accent">ERROR: Experiment not found.</p>
      </div>
    );
  }

  const handleStart = () => {
    const paramString = encodeURIComponent(JSON.stringify({ ...params, difficulty }));
    navigate(`/observation/${scenario.id}?params=${paramString}`);
  };

  return (
    <div className="min-h-screen bg-background relative">
      <div className="fixed inset-0 pointer-events-none scanline-overlay opacity-20" />

      <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">
        <Link to="/experiments" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground font-mono text-xs mb-8 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
          BACK TO EXPERIMENTS
        </Link>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
          {/* Header */}
          <div>
            <div className="font-mono text-xs text-primary tracking-widest mb-1">{scenario.codename}</div>
            <h1 className="font-mono text-2xl font-bold text-foreground">{scenario.title}</h1>
            <p className="font-mono text-xs text-muted-foreground mt-2 leading-relaxed max-w-xl">
              {scenario.briefing}
            </p>
          </div>

          {/* Protocol Rules */}
          <div className="border border-accent/20 bg-accent/5 p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-accent" />
              <span className="font-mono text-xs text-accent tracking-widest uppercase font-semibold">
                Observation Protocols
              </span>
            </div>
            <ul className="space-y-2">
              {scenario.rules.map((rule, i) => (
                <li key={rule.id} className="font-mono text-xs text-foreground flex items-start gap-2">
                  <span className="text-accent font-bold min-w-[20px]">{String(i + 1).padStart(2, "0")}.</span>
                  {rule.text}
                </li>
              ))}
            </ul>
          </div>

          {/* Difficulty */}
          <div className="border border-primary/30 bg-primary/5 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Gauge className="w-4 h-4 text-primary" />
              <span className="font-mono text-xs text-primary tracking-widest uppercase font-semibold">
                Difficulty Level
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "easy", label: "EASY", desc: "Longer detection windows. Fewer anomalies.", color: "border-primary/50 text-primary" },
                { id: "medium", label: "MEDIUM", desc: "Standard timing. Balanced challenge.", color: "border-yellow-400/50 text-yellow-400" },
                { id: "hard", label: "HARD", desc: "Short windows. High pressure. No mercy.", color: "border-accent/50 text-accent" },
              ].map(d => (
                <button
                  key={d.id}
                  onClick={() => setDifficulty(d.id)}
                  className={`border p-3 text-left transition-all ${difficulty === d.id ? `${d.color} bg-current/5` : "border-border text-muted-foreground hover:border-foreground/20"}`}
                  style={difficulty === d.id ? { backgroundColor: "rgba(255,255,255,0.03)" } : {}}
                >
                  <div className={`font-mono text-xs font-bold mb-1 ${difficulty === d.id ? d.color.split(" ")[1] : ""}`}>{d.label}</div>
                  <div className="font-mono text-[10px] text-muted-foreground leading-relaxed">{d.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Parameters */}
          <div className="border border-border bg-card p-5 space-y-5">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-4 h-4 text-primary" />
              <span className="font-mono text-xs text-primary tracking-widest uppercase font-semibold">
                Experiment Parameters
              </span>
            </div>

            {/* Lighting */}
            <div>
              <label className="font-mono text-xs text-muted-foreground flex items-center gap-2 mb-2">
                <Sun className="w-3.5 h-3.5" /> Lighting Condition
              </label>
              <Select value={params.lighting} onValueChange={v => setParams({ ...params, lighting: v })}>
                <SelectTrigger className="font-mono text-xs bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {scenario.parameters.lighting.options.map(opt => (
                    <SelectItem key={opt} value={opt} className="font-mono text-xs">
                      {opt.replace(/_/g, " ").toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Temperature */}
            <div>
              <label className="font-mono text-xs text-muted-foreground flex items-center gap-2 mb-2">
                <Thermometer className="w-3.5 h-3.5" /> Temperature: {params.temperature}°C
              </label>
              <Slider
                value={[params.temperature]}
                onValueChange={v => setParams({ ...params, temperature: v[0] })}
                min={scenario.parameters.temperature.min}
                max={scenario.parameters.temperature.max}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between font-mono text-xs text-muted-foreground mt-1">
                <span>{scenario.parameters.temperature.min}°C</span>
                <span>{scenario.parameters.temperature.max}°C</span>
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="font-mono text-xs text-muted-foreground flex items-center gap-2 mb-2">
                <Clock className="w-3.5 h-3.5" /> Session Duration
              </label>
              <Select value={params.duration} onValueChange={v => setParams({ ...params, duration: v })}>
                <SelectTrigger className="font-mono text-xs bg-secondary border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {scenario.parameters.duration.options.map(opt => (
                    <SelectItem key={opt} value={opt} className="font-mono text-xs">
                      {opt.toUpperCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Phases overview */}
          <div className="border border-border bg-card p-5">
            <span className="font-mono text-xs text-primary tracking-widest uppercase font-semibold block mb-3">
              Experiment Phases
            </span>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {scenario.phases.map(phase => (
                <div key={phase.id} className="border border-border p-3">
                  <div className="font-mono text-xs text-primary font-semibold">Phase {phase.id}</div>
                  <div className="font-mono text-xs text-foreground mt-1">{phase.name}</div>
                  <div className="font-mono text-xs text-muted-foreground mt-0.5">{phase.duration}s</div>
                </div>
              ))}
            </div>
          </div>

          {/* Start button */}
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleStart}
              className="font-mono text-sm tracking-widest uppercase px-12 py-6 bg-primary text-primary-foreground hover:bg-primary/80 transition-all"
            >
              <Play className="w-4 h-4 mr-3" />
              Initialize Experiment
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}