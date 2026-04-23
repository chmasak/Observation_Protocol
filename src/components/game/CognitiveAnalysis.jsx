import React from "react";
import { motion } from "framer-motion";
import { Brain, Zap, Eye, Activity } from "lucide-react";

function analyzeMetrics(metrics, detected, missed, violations) {
  const {
    reportTimings = [],
    idlePeriods = [],
    totalSwitches = 0,
    totalTime = 1,
    incorrectReports = 0,
    difficulty = "medium",
  } = metrics;

  const difficultyLabel = { easy: "Easy", medium: "Medium", hard: "Hard" }[difficulty] || "Medium";

  // --- FOCUS SCORE ---
  // Based on: low idle periods, consistent switching, few violations
  const avgIdle = idlePeriods.length > 0 ? idlePeriods.reduce((a, b) => a + b, 0) / idlePeriods.length : totalTime;
  const longIdleCount = idlePeriods.filter(p => p > 30).length;
  const switchRate = totalSwitches / (totalTime / 60); // switches per minute
  let focusScore = 100;
  focusScore -= longIdleCount * 12;
  focusScore -= violations * 8;
  focusScore -= Math.max(0, 15 - switchRate) * 2; // penalize very low switching
  focusScore = Math.max(0, Math.min(100, Math.round(focusScore)));

  // --- ALERTNESS SCORE ---
  // Based on: anomaly detection rate and speed
  const totalAnomalies = detected + missed;
  const detectionRate = totalAnomalies > 0 ? detected / totalAnomalies : 0;
  const avgResponseTime = reportTimings.length > 0
    ? reportTimings.reduce((a, b) => a + b, 0) / reportTimings.length
    : null;
  let alertnessScore = Math.round(detectionRate * 80);
  if (avgResponseTime !== null) {
    // Fast response (< 5s) is great, slow (> 12s) is poor
    const responseBonus = Math.max(0, Math.round((12 - avgResponseTime) / 12 * 20));
    alertnessScore += responseBonus;
  }
  alertnessScore = Math.max(0, Math.min(100, alertnessScore));

  // --- ADAPTABILITY SCORE ---
  // Based on: low incorrect reports, not over-switching, handling multiple anomalies
  let adaptScore = 100;
  adaptScore -= incorrectReports * 10;
  const overSwitch = Math.max(0, switchRate - 8); // penalize excessive switching
  adaptScore -= overSwitch * 5;
  // reward if they detected anomalies fast despite difficulty
  if (avgResponseTime !== null && avgResponseTime < 6) adaptScore += 10;
  adaptScore = Math.max(0, Math.min(100, Math.round(adaptScore)));

  // --- NARRATIVE INTERPRETATIONS ---
  const getFocusLabel = (s) => s >= 75 ? "Highly Focused" : s >= 50 ? "Moderate Focus" : s >= 25 ? "Distracted" : "Critically Unfocused";
  const getAlertnessLabel = (s) => s >= 75 ? "Highly Alert" : s >= 50 ? "Attentive" : s >= 25 ? "Sluggish" : "Unresponsive";
  const getAdaptLabel = (s) => s >= 75 ? "Highly Adaptive" : s >= 50 ? "Moderately Adaptive" : s >= 25 ? "Rigid" : "Confused";

  const getFocusInsight = (s, avgIdle) => {
    if (s >= 75) return `You maintained consistent surveillance with an average camera idle time of ~${Math.round(avgIdle)}s. No significant lapses detected.`;
    if (s >= 50) return `You cycled cameras adequately but had ${longIdleCount} extended idle period(s). Brief attention gaps noted.`;
    if (s >= 25) return `Prolonged focus on single feeds was detected (avg idle ~${Math.round(avgIdle)}s). You missed critical coverage windows.`;
    return `Severe focus breakdown. Extended inactivity and protocol violations suggest cognitive overload or disengagement.`;
  };

  const getAlertnessInsight = (s, avgResponseTime, detectionRate) => {
    const pct = Math.round(detectionRate * 100);
    if (s >= 75) return `You detected ${pct}% of anomalies${avgResponseTime ? ` with an average response time of ${avgResponseTime.toFixed(1)}s` : ""}. Excellent threat recognition.`;
    if (s >= 50) return `${pct}% detection rate. ${avgResponseTime ? `Average response: ${avgResponseTime.toFixed(1)}s. ` : ""}Some anomalies were missed, indicating partial alertness lapses.`;
    if (s >= 25) return `Only ${pct}% of anomalies were detected. Slow or absent responses suggest reduced situational awareness.`;
    return `Critical alertness failure. Most anomalies went undetected. Observer may have been overwhelmed or disoriented.`;
  };

  const getAdaptInsight = (s, incorrectReports) => {
    if (s >= 75) return `You avoided false positives${incorrectReports > 0 ? ` (only ${incorrectReports} incorrect report${incorrectReports > 1 ? "s" : ""})` : " entirely"} and adjusted your strategy effectively.`;
    if (s >= 50) return `${incorrectReports} false report${incorrectReports !== 1 ? "s" : ""} filed. You showed reasonable adaptability but struggled to differentiate real from decoy anomalies at times.`;
    if (s >= 25) return `${incorrectReports} false reports and signs of reactive over-reporting. Difficulty distinguishing signal from noise under pressure.`;
    return `High false report rate and erratic switching patterns. The anomalies disrupted your operational model significantly.`;
  };

  const getScoreColor = (s) => s >= 75 ? "text-primary" : s >= 50 ? "text-yellow-400" : s >= 25 ? "text-orange-400" : "text-accent";
  const getBarColor = (s) => s >= 75 ? "bg-primary" : s >= 50 ? "bg-yellow-400" : s >= 25 ? "bg-orange-400" : "bg-accent";

  return {
    difficulty: difficultyLabel,
    focus: { score: focusScore, label: getFocusLabel(focusScore), insight: getFocusInsight(focusScore, avgIdle), color: getScoreColor(focusScore), bar: getBarColor(focusScore) },
    alertness: { score: alertnessScore, label: getAlertnessLabel(alertnessScore), insight: getAlertnessInsight(alertnessScore, avgResponseTime, detectionRate), color: getScoreColor(alertnessScore), bar: getBarColor(alertnessScore) },
    adaptability: { score: adaptScore, label: getAdaptLabel(adaptScore), insight: getAdaptInsight(adaptScore, incorrectReports), color: getScoreColor(adaptScore), bar: getBarColor(adaptScore) },
    avgResponseTime,
    totalSwitches,
  };
}

export default function CognitiveAnalysis({ metrics, detected, missed, violations }) {
  if (!metrics) return null;

  const analysis = analyzeMetrics(metrics, detected, missed, violations);

  const metrics_display = [
    { key: "focus", label: "Focus", icon: Eye, data: analysis.focus },
    { key: "alertness", label: "Alertness", icon: Zap, data: analysis.alertness },
    { key: "adaptability", label: "Adaptability", icon: Activity, data: analysis.adaptability },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="border border-border bg-card p-5 mb-6"
    >
      <div className="flex items-center gap-2 mb-1">
        <Brain className="w-4 h-4 text-primary" />
        <span className="font-mono text-xs text-primary tracking-widest uppercase font-semibold">
          Cognitive Performance Analysis
        </span>
        <span className="ml-auto font-mono text-[10px] text-muted-foreground border border-border px-2 py-0.5">
          {analysis.difficulty.toUpperCase()}
        </span>
      </div>
      <p className="font-mono text-[10px] text-muted-foreground mb-4">
        Based on {analysis.totalSwitches} camera switches
        {analysis.avgResponseTime !== null ? ` · avg response ${analysis.avgResponseTime.toFixed(1)}s` : ""}
      </p>

      <div className="space-y-5">
        {metrics_display.map(({ key, label, icon: Icon, data }) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1.5">
                <Icon className={`w-3 h-3 ${data.color}`} />
                <span className="font-mono text-xs text-foreground">{label}</span>
                <span className={`font-mono text-xs font-bold ${data.color}`}>— {data.label}</span>
              </div>
              <span className={`font-mono text-xs font-bold ${data.color}`}>{data.score}/100</span>
            </div>
            {/* Bar */}
            <div className="h-1.5 bg-secondary rounded-full mb-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${data.score}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={`h-full rounded-full ${data.bar}`}
              />
            </div>
            <p className="font-mono text-[10px] text-muted-foreground leading-relaxed">
              {data.insight}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}