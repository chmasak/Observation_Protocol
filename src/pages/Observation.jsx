import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  SCENARIOS,
  createInitialGameState,
  gameTick,
  switchCamera,
  reportAnomaly,
  terminateExperiment,
  getInitialFeedDelays,
} from "@/lib/gameEngine";
import {
  initAudio,
  stopAudio,
  updateAudioForAnomalyLevel,
  playAnomalyCue,
  maybePlayTensionEvent,
  scheduleAmbientWhisper,
} from "@/lib/audioEngine";
import StatusBar from "@/components/game/StatusBar";
import MultiCameraGrid from "@/components/game/MultiCameraGrid";
import FocusedFeed from "@/components/game/FocusedFeed";
import CameraSwitcher from "@/components/game/CameraSwitcher";
import ProtocolPanel from "@/components/game/ProtocolPanel";
import LogPanel from "@/components/game/LogPanel";
import ActionBar from "@/components/game/ActionBar";
import AnomalyAlert from "@/components/game/AnomalyAlert";
import ConflictingRuleWarning from "@/components/game/ConflictingRuleWarning";
import HintButton from "@/components/game/HintButton";
import HorrorOverlay from "@/components/game/HorrorOverlay";

export default function Observation() {
  const navigate = useNavigate();
  const pathParts = window.location.pathname.split("/");
  const scenarioId = pathParts[pathParts.length - 1];
  const scenario = SCENARIOS.find(s => s.id === scenarioId);

  const urlParams = new URLSearchParams(window.location.search);
  let params;
  try {
    params = JSON.parse(decodeURIComponent(urlParams.get("params") || "{}"));
  } catch {
    params = {};
  }

  const feedConfig = scenario ? getInitialFeedDelays(scenario) : { delays: {}, looped: new Set() };
  const feedDelays = feedConfig.delays;
  const loopedCameras = feedConfig.looped;

  const [state, setState] = useState(() => {
    if (!scenario) return null;
    return createInitialGameState(scenario, params);
  });

  const [audioStarted, setAudioStarted] = useState(false);
  const prevAnomalyLevel = useRef(0);
  const prevActiveAnomalyCount = useRef(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Cognitive tracking
  const cognitiveMetrics = useRef({
    reportTimings: [],        // seconds between anomaly appearance and report
    cameraSwitchTimestamps: [], // timestamps of each switch
    idlePeriods: [],          // durations where no switch occurred
    lastSwitchTime: 0,
    anomalyAppearTimes: {},   // anomalyId -> time it appeared
  });

  // Track when anomalies appear
  useEffect(() => {
    if (!state) return;
    state.activeAnomalies.forEach(a => {
      const key = `${a.camera}_${a.appearedAt}`;
      if (!cognitiveMetrics.current.anomalyAppearTimes[key]) {
        cognitiveMetrics.current.anomalyAppearTimes[key] = a.appearedAt;
      }
    });
  }, [state?.activeAnomalies?.length]);

  // Track detected anomalies for response timing
  const prevDetectedCount = useRef(0);
  useEffect(() => {
    if (!state) return;
    if (state.detectedAnomalies.length > prevDetectedCount.current) {
      const newest = state.detectedAnomalies[state.detectedAnomalies.length - 1];
      if (newest) {
        const responseTime = state.elapsedTime - newest.appearedAt;
        cognitiveMetrics.current.reportTimings.push(responseTime);
      }
    }
    prevDetectedCount.current = state.detectedAnomalies.length;
  }, [state?.detectedAnomalies?.length]);

  // Track camera switch intervals
  const prevSwitchCount = useRef(0);
  useEffect(() => {
    if (!state) return;
    if (state.cameraSwitchCount > prevSwitchCount.current) {
      const now = state.elapsedTime;
      const gap = now - cognitiveMetrics.current.lastSwitchTime;
      cognitiveMetrics.current.cameraSwitchTimestamps.push(now);
      if (gap > 0) cognitiveMetrics.current.idlePeriods.push(gap);
      cognitiveMetrics.current.lastSwitchTime = now;
    }
    prevSwitchCount.current = state.cameraSwitchCount;
  }, [state?.cameraSwitchCount]);

  // Audio init on first interaction
  const startAudio = useCallback(() => {
    if (!audioStarted) {
      initAudio();
      setAudioStarted(true);
    }
  }, [audioStarted]);

  // Game tick
  useEffect(() => {
    if (!scenario || !state?.isRunning) return;
    const interval = setInterval(() => {
      setState(prev => {
        const next = gameTick(prev, scenario);
        if (!next.isRunning && next.outcome) {
          setTimeout(() => {
            const cm = cognitiveMetrics.current;
            const metricsParam = encodeURIComponent(JSON.stringify({
              reportTimings: cm.reportTimings,
              switchTimestamps: cm.cameraSwitchTimestamps,
              idlePeriods: cm.idlePeriods,
              totalSwitches: next.cameraSwitchCount,
              totalTime: next.elapsedTime,
              incorrectReports: next.incorrectReports || 0,
              difficulty: next.difficulty || "medium",
            }));
            navigate(`/outcome?result=${next.outcome}&score=${next.score}&detected=${next.detectedAnomalies.length}&missed=${next.missedAnomalies.length}&violations=${next.ruleViolations.length}&scenario=${scenarioId}&metrics=${metricsParam}`);
          }, 2000);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [scenario, state?.isRunning]);

  // Audio effects sync
  useEffect(() => {
    if (!state || !audioStarted) return;
    const level = state.anomalyLevel;
    if (level !== prevAnomalyLevel.current) {
      updateAudioForAnomalyLevel(level);
      scheduleAmbientWhisper(level);
      prevAnomalyLevel.current = level;
    }
    maybePlayTensionEvent(level);

    // New anomaly appeared — play positional cue
    const currentCount = state.activeAnomalies.filter(a => !a.detected).length;
    if (currentCount > prevActiveAnomalyCount.current) {
      const newest = state.activeAnomalies.find(a => !a.detected);
      if (newest) {
        const camIndex = scenario.cameras.findIndex(c => c.id === newest.camera);
        const isFake = newest.isDynamic;
        playAnomalyCue(camIndex, isFake);
      }
    }
    prevActiveAnomalyCount.current = currentCount;
  }, [state?.anomalyLevel, state?.activeAnomalies?.length, audioStarted]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => stopAudio();
  }, []);

  const handleSwitchCamera = useCallback((camId) => {
    startAudio();
    setState(prev => switchCamera(prev, camId));
  }, [startAudio]);

  const handleReport = useCallback(() => {
    startAudio();
    setState(prev => reportAnomaly(prev));
  }, [startAudio]);

  const handleTerminate = useCallback(() => {
    setState(prev => {
      const next = terminateExperiment(prev);
      setTimeout(() => {
        const cm = cognitiveMetrics.current;
        const metricsParam = encodeURIComponent(JSON.stringify({
          reportTimings: cm.reportTimings,
          switchTimestamps: cm.cameraSwitchTimestamps,
          idlePeriods: cm.idlePeriods,
          totalSwitches: next.cameraSwitchCount,
          totalTime: next.elapsedTime,
          incorrectReports: next.incorrectReports || 0,
          difficulty: next.difficulty || "medium",
        }));
        navigate(`/outcome?result=${next.outcome}&score=${next.score}&detected=${next.detectedAnomalies.length}&missed=${next.missedAnomalies.length}&violations=${next.ruleViolations.length}&scenario=${scenarioId}&metrics=${metricsParam}&terminated=1`);
      }, 1500);
      return next;
    });
  }, [navigate, scenarioId]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      startAudio();
      if (e.key >= "1" && e.key <= "4" && scenario) {
        const idx = parseInt(e.key) - 1;
        if (scenario.cameras[idx]) {
          handleSwitchCamera(scenario.cameras[idx].id);
        }
      }
      if (e.key === "r" || e.key === "R") {
        handleReport();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [scenario, handleSwitchCamera, handleReport, startAudio]);

  if (!scenario || !state) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="font-mono text-accent">ERROR: Experiment data corrupted.</p>
      </div>
    );
  }

  const currentPhase = state.phases.find(p => p.id === state.currentPhase);
  const focusedCameraId = state.focusedCamera || scenario.cameras[0].id;
  const focusedCameraIndex = scenario.cameras.findIndex(c => c.id === focusedCameraId);
  const focusedFeedDelay = feedDelays[focusedCameraId] || 0;
  const isFocusedLooped = loopedCameras.has(focusedCameraId);

  // Conflicting rules active in current situation
  const conflictingRuleIds = scenario.conflictingRules || [];
  const hasActiveConflict = state.activeAnomalies.some(a => !a.detected) &&
    conflictingRuleIds.length >= 2;

  return (
    <div
      className="h-screen bg-background flex flex-col overflow-hidden"
      onClick={startAudio}
    >
      {/* Status bar */}
      <StatusBar
        state={state}
        scenario={scenario}
        currentPhaseName={currentPhase?.name || "Unknown"}
      />

      {/* Anomaly alert */}
      <AnomalyAlert
        activeAnomalies={state.activeAnomalies}
        anomalyLevel={state.anomalyLevel}
      />

      {/* Conflicting protocol warning */}
      {hasActiveConflict && (
        <ConflictingRuleWarning
          rules={scenario.rules.filter(r => conflictingRuleIds.includes(r.id))}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">

        {/* Left: Camera section */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">

          {/* Dual layout: grid + focused feed */}
          <div className="flex-1 flex flex-col md:flex-row min-h-0 gap-0">

            {/* Multi-camera thumbnail grid */}
            <div className="md:w-56 lg:w-64 h-40 md:h-full border-b md:border-b-0 md:border-r border-border flex-shrink-0">
              <MultiCameraGrid
                state={state}
                scenario={scenario}
                focusedCamera={focusedCameraId}
                onFocus={handleSwitchCamera}
                feedDelays={feedDelays}
                loopedCameras={loopedCameras}
                peripheralEvents={state.peripheralEvents || {}}
              />
            </div>

            {/* Main focused feed */}
            <div className="flex-1 flex flex-col min-h-0">
              <FocusedFeed
                state={state}
                scenario={scenario}
                cameraId={focusedCameraId}
                feedDelay={focusedFeedDelay}
                isLooped={isFocusedLooped}
              />
            </div>
          </div>

          {/* Camera switcher + actions */}
          <div
            className={`bg-card border-t border-border px-4 py-3 space-y-3 flex-shrink-0 transition-all duration-500
              ${state.uiCorrupted ? "translate-x-[1px]" : ""}`}
          >
            <CameraSwitcher
              cameras={scenario.cameras}
              activeCamera={focusedCameraId}
              onSwitch={handleSwitchCamera}
              activeAnomalies={state.activeAnomalies}
            />
            <div className="flex items-center gap-3">
              <ActionBar
                onReport={handleReport}
                onTerminate={handleTerminate}
                activeAnomalyCount={state.activeAnomalies.filter(a => !a.detected).length}
                score={state.score}
              />
              <HintButton scenarioId={scenarioId} />
            </div>
          </div>
        </div>

        {/* Right side panel */}
        <div className="w-full md:w-72 lg:w-80 border-t md:border-t-0 md:border-l border-border flex flex-col overflow-hidden flex-shrink-0">
          <div className="overflow-y-auto flex-1 space-y-0">
            <ProtocolPanel
              rules={scenario.rules}
              violations={state.ruleViolations}
              conflictingRuleIds={conflictingRuleIds}
            />
            <LogPanel
              logs={state.logs}
              anomalyLevel={state.anomalyLevel}
            />
          </div>
        </div>
      </div>

      {/* Keyboard hint */}
      <div className="bg-card border-t border-border px-4 py-1.5 hidden md:flex items-center gap-4 flex-shrink-0">
        <span className="font-mono text-xs text-muted-foreground">
          [1-4] Switch Camera — [R] Report Anomaly — Click grid to focus feed
        </span>
        {!audioStarted && (
          <span className="font-mono text-xs text-yellow-500/70 ml-auto">
            Click anywhere to enable audio
          </span>
        )}
      </div>

      {/* Horror effects overlay */}
      <HorrorOverlay
        anomalyLevel={state.anomalyLevel}
        isRunning={state.isRunning}
        audioStarted={audioStarted}
      />

      {/* Game over overlay */}
      {!state.isRunning && (
        <div className="fixed inset-0 bg-background/90 flex items-center justify-center z-50">
          <div className="text-center">
            <p className="font-mono text-lg text-accent animate-pulse">
              {state.outcome === "compromised"
                ? "SYSTEM BREACH — OBSERVER COMPROMISED"
                : "EXPERIMENT TERMINATED"}
            </p>
            <p className="font-mono text-xs text-muted-foreground mt-2">Processing results...</p>
          </div>
        </div>
      )}
    </div>
  );
}