// ==========================================
// SCENARIOS
// ==========================================
export const SCENARIOS = [
  {
    id: "mirror_ritual",
    title: "The Mirror Ritual",
    codename: "EXPERIMENT MR-7",
    classification: "LEVEL 4 — RESTRICTED",
    briefing: "A subject performs a repetition ritual before a two-way mirror in a sealed observation room. Previous trials suggest the reflection begins to act independently after prolonged exposure. Your task is to observe and document all deviations from expected behavior.",
    cameras: [
      { id: "cam_a", label: "CAM-A: Primary Mirror", position: "Front-facing mirror view" },
      { id: "cam_b", label: "CAM-B: Room Overview", position: "Ceiling corner wide angle" },
      { id: "cam_c", label: "CAM-C: Corridor", position: "Hallway outside room" },
      { id: "cam_d", label: "CAM-D: Control Room", position: "Your observation station" },
    ],
    rules: [
      { id: "r1", text: "Do not observe Camera A for more than 30 consecutive seconds", type: "time_limit", camera: "cam_a", limit: 30 },
      { id: "r2", text: "Switch cameras immediately if the subject stops moving", type: "movement_stop" },
      { id: "r3", text: "Do not switch to Camera D during Phase 2", type: "camera_restrict", camera: "cam_d", phase: 2 },
      { id: "r4", text: "Log any anomaly within 10 seconds of detection", type: "report_time", limit: 10 },
      { id: "r5", text: "Do not look away from the monitor during Phase 3", type: "attention", phase: 3 },
      { id: "r6", text: "You must not switch feeds during an active anomaly event", type: "no_switch_during_anomaly" },
    ],
    conflictingRules: ["r1", "r6"], // r1 says switch away, r6 says don't switch during anomaly
    phases: [
      { id: 1, name: "Calibration", duration: 45, description: "Subject enters. Baseline readings." },
      { id: 2, name: "Ritual Initiation", duration: 60, description: "Subject begins repetition sequence." },
      { id: 3, name: "Observation Critical", duration: 50, description: "Peak anomaly window. Do not look away." },
      { id: 4, name: "Conclusion", duration: 40, description: "Subject exits or... doesn't." },
    ],
    events: [
      { time: 10, camera: "cam_a", type: "normal", description: "Subject enters room, approaches mirror." },
      { time: 20, camera: "cam_b", type: "normal", description: "Subject begins ritual gestures." },
      { time: 48, camera: "cam_a", type: "anomaly", anomalyType: "delay", description: "Reflection movement lags by 0.4 seconds.", detectable: true, timeWindow: 18 },
      { time: 55, camera: "cam_c", type: "fake_anomaly", description: "Corridor light flickers briefly. [SENSOR ERROR?]" },
      { time: 65, camera: "cam_b", type: "fake_anomaly", description: "Motion sensor briefly triggered. No visual confirmation." },
      { time: 70, camera: "cam_a", type: "anomaly", anomalyType: "independent", description: "Reflection turns head while subject remains still.", detectable: true, timeWindow: 16 },
      { time: 82, camera: "cam_c", type: "anomaly", anomalyType: "presence_peripheral", description: "Shadow shifts at edge of corridor frame.", detectable: true, timeWindow: 14, peripheral: true },
      { time: 85, camera: "cam_b", type: "anomaly", anomalyType: "duplication", description: "Two shadows visible. Only one subject present.", detectable: true, timeWindow: 20 },
      { time: 100, camera: "cam_d", type: "anomaly", anomalyType: "observer", description: "Your reflection visible in monitor. You are not near a mirror.", detectable: true, timeWindow: 18 },
      { time: 115, camera: "cam_a", type: "anomaly", anomalyType: "breach", description: "Reflection steps forward. Subject steps back.", detectable: true, timeWindow: 16 },
      { time: 130, camera: "cam_c", type: "anomaly", anomalyType: "presence", description: "Figure standing in corridor. No personnel scheduled.", detectable: true, timeWindow: 20 },
      { time: 150, camera: "cam_a", type: "normal", description: "Subject completes ritual. Room returns to baseline." },
    ],
    parameters: {
      lighting: { default: "fluorescent", options: ["fluorescent", "infrared", "ultraviolet"] },
      temperature: { default: 21, min: 15, max: 30 },
      duration: { default: "standard", options: ["shortened", "standard", "extended"] },
    },
  },
  {
    id: "corridor_loop",
    title: "The Infinite Corridor",
    codename: "EXPERIMENT CL-13",
    classification: "LEVEL 3 — MONITORED",
    briefing: "A subject walks through a corridor that loops back on itself. Measurements confirm the corridor is 47 meters long, but subjects report walking for hours without reaching the end. Camera placement suggests spatial properties may be... flexible.",
    cameras: [
      { id: "cam_a", label: "CAM-A: Corridor Entry", position: "Entrance point" },
      { id: "cam_b", label: "CAM-B: Corridor Mid", position: "Midpoint marker" },
      { id: "cam_c", label: "CAM-C: Corridor End", position: "Terminal point" },
      { id: "cam_d", label: "CAM-D: External", position: "Building exterior" },
    ],
    rules: [
      { id: "r1", text: "Count every time the subject passes a camera. Report if count exceeds expected value.", type: "count_watch" },
      { id: "r2", text: "Do not observe Camera C during the first 60 seconds", type: "camera_restrict", camera: "cam_c", timeLimit: 60 },
      { id: "r3", text: "Switch cameras every 20 seconds minimum", type: "switch_interval", limit: 20 },
      { id: "r4", text: "If the subject appears on two cameras simultaneously, terminate immediately", type: "duplication_terminate" },
      { id: "r5", text: "Do not engage with audio anomalies", type: "audio_ignore" },
      { id: "r6", text: "Maintain focus on a single feed during Phase 3 — do not switch", type: "no_switch_phase", phase: 3 },
    ],
    conflictingRules: ["r3", "r6"], // r3 says switch every 20s, r6 says don't switch in phase 3
    phases: [
      { id: 1, name: "Entry Protocol", duration: 40, description: "Subject enters corridor. Walking speed measured." },
      { id: 2, name: "First Loop", duration: 55, description: "Subject should reach end and return." },
      { id: 3, name: "Spatial Deviation", duration: 50, description: "Corridor properties may shift." },
      { id: 4, name: "Extraction", duration: 45, description: "Subject guided to exit." },
    ],
    events: [
      { time: 8, camera: "cam_a", type: "normal", description: "Subject enters corridor at standard pace." },
      { time: 25, camera: "cam_b", type: "normal", description: "Subject passes midpoint marker." },
      { time: 42, camera: "cam_c", type: "normal", description: "Subject reaches terminal point." },
      { time: 50, camera: "cam_a", type: "fake_anomaly", description: "Flickering on cam_a feed. Possible cable fault." },
      { time: 55, camera: "cam_b", type: "anomaly", anomalyType: "spatial", description: "Subject passes midpoint again. Walking direction unchanged.", detectable: true, timeWindow: 20 },
      { time: 68, camera: "cam_a", type: "anomaly", anomalyType: "time_mismatch", description: "Timestamp on camera reads 3 hours ahead.", detectable: true, timeWindow: 16 },
      { time: 75, camera: "cam_c", type: "fake_anomaly", description: "Brightness spike detected on cam_c. Calibration artifact." },
      { time: 80, camera: "cam_c", type: "anomaly", anomalyType: "duplication", description: "Subject visible on CAM-C. Also visible on CAM-A.", detectable: true, timeWindow: 18, peripheral: false },
      { time: 88, camera: "cam_d", type: "anomaly", anomalyType: "structural", description: "Building exterior shows no corridor structure.", detectable: true, timeWindow: 18 },
      { time: 100, camera: "cam_b", type: "anomaly", anomalyType: "movement", description: "Subject walking backwards. Subject reports walking forward.", detectable: true, timeWindow: 20, peripheral: true },
      { time: 115, camera: "cam_a", type: "anomaly", anomalyType: "presence", description: "Second figure visible at corridor entry.", detectable: true, timeWindow: 16 },
      { time: 155, camera: "cam_a", type: "normal", description: "Subject exits corridor. Elapsed time: 2 minutes. Subject reports: 4 hours." },
    ],
    parameters: {
      lighting: { default: "fluorescent", options: ["fluorescent", "emergency_red", "natural"] },
      temperature: { default: 19, min: 10, max: 25 },
      duration: { default: "standard", options: ["shortened", "standard", "extended"] },
    },
  },
  {
    id: "empty_room",
    title: "The Empty Room",
    codename: "EXPERIMENT ER-22",
    classification: "LEVEL 5 — CLASSIFIED",
    briefing: "An empty room is monitored for 72 hours. No subject enters. No personnel are assigned. Previous monitoring sessions have reported... inconsistencies. Your task is to confirm the room remains empty. Nothing should be there. If something appears, document it. Do not interact.",
    cameras: [
      { id: "cam_a", label: "CAM-A: North Wall", position: "North-facing wide angle" },
      { id: "cam_b", label: "CAM-B: South Wall", position: "South-facing wide angle" },
      { id: "cam_c", label: "CAM-C: Ceiling", position: "Overhead downward" },
      { id: "cam_d", label: "CAM-D: Door", position: "Interior door frame" },
    ],
    rules: [
      { id: "r1", text: "The room is empty. Report anything that suggests otherwise.", type: "emptiness_check" },
      { id: "r2", text: "Do not acknowledge any sounds from the feed", type: "audio_ignore" },
      { id: "r3", text: "Cycle through all cameras every 40 seconds", type: "cycle_all", limit: 40 },
      { id: "r4", text: "If you see a face, do not make eye contact. Switch cameras immediately.", type: "face_avoid" },
      { id: "r5", text: "Do not observe after the system suggests you stop", type: "system_obey" },
      { id: "r6", text: "Maintain continuous observation — do not switch feeds mid-event", type: "no_switch_during_anomaly" },
    ],
    conflictingRules: ["r3", "r6"], // cycle all vs. don't switch mid-anomaly
    phases: [
      { id: 1, name: "Initial Scan", duration: 50, description: "Verify room is empty. Confirm baseline." },
      { id: 2, name: "Extended Observation", duration: 55, description: "Monitor for environmental changes." },
      { id: 3, name: "Anomaly Window", duration: 50, description: "Historically highest activity period." },
      { id: 4, name: "Final Check", duration: 40, description: "Confirm room status. Prepare report." },
    ],
    events: [
      { time: 12, camera: "cam_a", type: "normal", description: "Room confirmed empty. No movement detected." },
      { time: 30, camera: "cam_c", type: "normal", description: "Overhead view confirms empty room." },
      { time: 45, camera: "cam_b", type: "fake_anomaly", description: "Pixel artifact on south wall. Compression error." },
      { time: 52, camera: "cam_b", type: "anomaly", anomalyType: "shadow", description: "Shadow in corner. No object casting it.", detectable: true, timeWindow: 20 },
      { time: 62, camera: "cam_a", type: "fake_anomaly", description: "North wall texture render artifact detected." },
      { time: 65, camera: "cam_d", type: "anomaly", anomalyType: "door", description: "Door handle rotates 3 degrees. Door remains closed.", detectable: true, timeWindow: 16, peripheral: true },
      { time: 78, camera: "cam_a", type: "anomaly", anomalyType: "presence", description: "Chair visible in room. Room inventory: 0 items.", detectable: true, timeWindow: 18 },
      { time: 88, camera: "cam_c", type: "fake_anomaly", description: "Ceiling camera focal shift. Automatic recalibration." },
      { time: 92, camera: "cam_c", type: "anomaly", anomalyType: "face", description: "Face looking directly into ceiling camera. Room is empty.", detectable: true, timeWindow: 14 },
      { time: 105, camera: "cam_b", type: "anomaly", anomalyType: "text", description: "Words appearing on south wall. They read: 'STOP WATCHING'.", detectable: true, timeWindow: 18 },
      { time: 112, camera: "cam_a", type: "anomaly", anomalyType: "peripheral_motion", description: "Movement at far edge of north camera frame.", detectable: true, timeWindow: 13, peripheral: true },
      { time: 120, camera: "cam_d", type: "anomaly", anomalyType: "observer", description: "Figure standing at door. Wearing your exact clothing.", detectable: true, timeWindow: 16 },
      { time: 140, camera: "cam_a", type: "anomaly", anomalyType: "breach", description: "Camera feed shows this room. You are in the room. You are not.", detectable: true, timeWindow: 20 },
      { time: 160, camera: "cam_c", type: "normal", description: "Room is empty. Room has always been empty." },
    ],
    parameters: {
      lighting: { default: "fluorescent", options: ["fluorescent", "none", "infrared"] },
      temperature: { default: 20, min: 5, max: 35 },
      duration: { default: "standard", options: ["shortened", "standard", "extended"] },
    },
  },
];

// ==========================================
// FEED DELAY CONFIG (per scenario)
// ==========================================
export function getInitialFeedDelays(scenario) {
  // Mirror ritual: cam_c delayed, cam_d looped
  // Corridor: cam_b and cam_c delayed  
  // Empty room: cam_b looped, cam_d delayed
  const configs = {
    mirror_ritual: { cam_c: 7 },
    corridor_loop: { cam_b: 5, cam_c: 9 },
    empty_room: { cam_d: 6 },
  };
  const loopedConfigs = {
    mirror_ritual: new Set(["cam_d"]),
    corridor_loop: new Set([]),
    empty_room: new Set(["cam_b"]),
  };
  return {
    delays: configs[scenario.id] || {},
    looped: loopedConfigs[scenario.id] || new Set(),
  };
}

// ==========================================
// GAME STATE MANAGEMENT
// ==========================================
// Difficulty window multipliers: easy = bigger windows, hard = smaller
const DIFFICULTY_WINDOW_MULT = { easy: 1.6, medium: 1.0, hard: 0.6 };

export function createInitialGameState(scenario, params) {
  const durationMultiplier = params.duration === "shortened" ? 0.7 : params.duration === "extended" ? 1.4 : 1;
  const phases = scenario.phases.map(p => ({
    ...p,
    duration: Math.round(p.duration * durationMultiplier),
  }));
  const totalDuration = phases.reduce((sum, p) => sum + p.duration, 0);

  const diffWindowMult = DIFFICULTY_WINDOW_MULT[params.difficulty] || 1.0;

  return {
    scenarioId: scenario.id,
    params,
    difficulty: params.difficulty || "medium",
    diffWindowMult,
    phases,
    totalDuration,
    currentPhase: 1,
    elapsedTime: 0,
    activeCamera: scenario.cameras[0].id,
    focusedCamera: scenario.cameras[0].id,
    cameraWatchTime: {},
    lastCameraSwitch: 0,
    cameraSwitchCount: 0,
    anomalyLevel: 0,
    ruleViolations: [],
    detectedAnomalies: [],
    missedAnomalies: [],
    activeAnomalies: [],
    fakeAnomalies: [],       // Decoys — not real, don't need reporting
    anomalyTimeWindows: {},  // cameraId -> seconds remaining
    peripheralEvents: {},    // cameraId -> event
    logs: [],
    pendingLogs: [],         // Delayed log entries
    score: 0,
    isRunning: true,
    isTerminated: false,
    outcome: null,
    observerRisk: 0,
    systemStability: 100,
    uiCorrupted: false,
    lastSwitchTimestamp: 0,
    allCamerasVisited: {},
    // Dynamic difficulty
    difficultyMultiplier: 1.0,
    rapidSwitchCount: 0,
    consecutiveMisses: 0,
    incorrectReports: 0,
  };
}

// ==========================================
// GAME TICK — called every second
// ==========================================
export function gameTick(state, scenario) {
  if (!state.isRunning) return state;

  let newState = { ...state };
  newState.elapsedTime += 1;

  // Update phase
  let elapsed = 0;
  for (const phase of newState.phases) {
    elapsed += phase.duration;
    if (newState.elapsedTime <= elapsed) {
      newState.currentPhase = phase.id;
      break;
    }
  }

  // Check if experiment is over
  if (newState.elapsedTime >= newState.totalDuration) {
    newState.isRunning = false;
    newState.outcome = calculateOutcome(newState);
    return newState;
  }

  // Track camera watch time
  const cam = newState.activeCamera;
  newState.cameraWatchTime = { ...newState.cameraWatchTime };
  newState.cameraWatchTime[cam] = (newState.cameraWatchTime[cam] || 0) + 1;

  newState.allCamerasVisited = { ...newState.allCamerasVisited };
  newState.allCamerasVisited[cam] = newState.elapsedTime;

  // Check rule violations
  newState = checkRules(newState, scenario);

  // Process events
  newState = processEvents(newState, scenario);

  // Tick anomaly time windows (time pressure)
  newState = tickAnomalyWindows(newState);

  // Process pending (delayed) logs
  newState = processPendingLogs(newState);

  // Dynamic difficulty
  newState = updateDynamicDifficulty(newState, scenario);

  // Update anomaly level
  const violationCount = newState.ruleViolations.length;
  const missCount = newState.missedAnomalies.length;
  const pressureScore = violationCount * 1.2 + missCount * 1.5 + newState.incorrectReports * 0.5;
  if (pressureScore >= 8) newState.anomalyLevel = 4;
  else if (pressureScore >= 5) newState.anomalyLevel = 3;
  else if (pressureScore >= 2.5) newState.anomalyLevel = 2;
  else if (pressureScore >= 1) newState.anomalyLevel = 1;
  else newState.anomalyLevel = 0;

  // System stability
  newState.systemStability = Math.max(0, 100 - (violationCount * 10) - (missCount * 10) - (newState.incorrectReports * 5));

  // Observer risk
  newState.observerRisk = Math.min(100, (violationCount * 8) + (newState.anomalyLevel * 12) + (missCount * 7) + (newState.rapidSwitchCount * 2));

  // UI corruption at high anomaly levels
  newState.uiCorrupted = newState.anomalyLevel >= 3;

  // Auto-terminate at critical levels
  if (newState.systemStability <= 0 || newState.observerRisk >= 100) {
    newState.isRunning = false;
    newState.outcome = "compromised";
  }

  return newState;
}

// ==========================================
// ANOMALY TIME WINDOWS (Time Pressure)
// ==========================================
function tickAnomalyWindows(state) {
  const newState = { ...state };
  newState.anomalyTimeWindows = { ...state.anomalyTimeWindows };
  newState.activeAnomalies = [...state.activeAnomalies];
  newState.missedAnomalies = [...state.missedAnomalies];
  newState.logs = [...state.logs];

  const timedOut = [];

  for (const anomaly of newState.activeAnomalies) {
    if (!anomaly.detected && anomaly.timeWindow) {
      const age = state.elapsedTime - anomaly.appearedAt;
      const remaining = anomaly.timeWindow - age;
      if (remaining <= 0) {
        // Expired — escalate
        timedOut.push(anomaly);
        delete newState.anomalyTimeWindows[anomaly.camera];
      } else {
        newState.anomalyTimeWindows[anomaly.camera] = remaining;
      }
    }
  }

  if (timedOut.length > 0) {
    newState.missedAnomalies = [...newState.missedAnomalies, ...timedOut];
    newState.consecutiveMisses = (state.consecutiveMisses || 0) + timedOut.length;
    newState.activeAnomalies = newState.activeAnomalies.filter(a => !timedOut.includes(a));
    for (const missed of timedOut) {
      newState.logs.push({
        time: state.elapsedTime,
        type: "missed",
        message: `ANOMALY MISSED: ${missed.description}`,
        phase: newState.currentPhase,
      });
    }
  }

  // Cleanup fake anomalies after 12 seconds
  if (state.fakeAnomalies) {
    newState.fakeAnomalies = state.fakeAnomalies.filter(a => (state.elapsedTime - a.appearedAt) < 12);
  }

  // Clear peripheral events after 3 seconds
  newState.peripheralEvents = {};
  if (state.peripheralEvents) {
    for (const [camId, ev] of Object.entries(state.peripheralEvents)) {
      if ((state.elapsedTime - ev.time) < 3) {
        newState.peripheralEvents[camId] = ev;
      }
    }
  }

  return newState;
}

// ==========================================
// DELAYED LOG PROCESSING
// ==========================================
function processPendingLogs(state) {
  const newState = { ...state };
  newState.pendingLogs = [...state.pendingLogs];
  newState.logs = [...state.logs];

  const ready = newState.pendingLogs.filter(l => l.deliverAt <= state.elapsedTime);
  if (ready.length > 0) {
    // Occasionally contradict a previous log
    for (const log of ready) {
      let finalLog = { ...log };
      delete finalLog.deliverAt;
      if (state.anomalyLevel >= 2 && Math.random() < 0.25) {
        finalLog.contradicted = true;
        finalLog.message = finalLog.message + " [CONTRADICTS PREVIOUS ENTRY]";
      }
      newState.logs.push(finalLog);
    }
    newState.pendingLogs = newState.pendingLogs.filter(l => l.deliverAt > state.elapsedTime);
  }

  return newState;
}

// ==========================================
// DYNAMIC DIFFICULTY
// ==========================================
function updateDynamicDifficulty(state, scenario) {
  const newState = { ...state };

  // Track rapid switching (3+ switches in 5 seconds)
  const recentSwitch = state.cameraSwitchCount;
  if (recentSwitch > (state._prevSwitchCount || 0) + 2) {
    newState.rapidSwitchCount = (state.rapidSwitchCount || 0) + 1;
  }
  newState._prevSwitchCount = recentSwitch;

  // Scale difficulty — increase anomaly frequency by injecting extra events dynamically
  const multiplier = Math.min(2.5, 1 + (state.consecutiveMisses || 0) * 0.2 + (state.incorrectReports || 0) * 0.15);
  newState.difficultyMultiplier = multiplier;

  // Inject extra anomalies when difficulty is high (at specific intervals)
  if (multiplier >= 1.5 && state.elapsedTime % Math.floor(25 / multiplier) === 0 && state.elapsedTime > 30) {
    const cam = scenario.cameras[state.elapsedTime % scenario.cameras.length];
    const alreadyActive = state.activeAnomalies.some(a => a.camera === cam.id);
    if (!alreadyActive) {
      const extraAnomalies = [
        { description: "Unscheduled environmental reading spike detected.", anomalyType: "environmental" },
        { description: "Shadow displacement recorded — no physical cause identified.", anomalyType: "shadow" },
        { description: "Micro-tremor registered in feed. Origin: unknown.", anomalyType: "tremor" },
        { description: "Reflective surface showing inconsistent geometry.", anomalyType: "geometry" },
      ];
      const chosen = extraAnomalies[state.elapsedTime % extraAnomalies.length];
      newState.activeAnomalies = [...newState.activeAnomalies, {
        ...chosen,
        camera: cam.id,
        time: state.elapsedTime,
        type: "anomaly",
        detectable: true,
        appearedAt: state.elapsedTime,
        detected: false,
        timeWindow: Math.max(7, Math.floor(14 / multiplier)),
        isDynamic: true,
      }];
    }
  }

  return newState;
}

// ==========================================
// RULE CHECKING
// ==========================================
function checkRules(state, scenario) {
  const newState = { ...state };
  newState.ruleViolations = [...state.ruleViolations];
  newState.logs = [...state.logs];

  for (const rule of scenario.rules) {
    const alreadyViolated = newState.ruleViolations.some(v => v.ruleId === rule.id && v.time === newState.elapsedTime);
    if (alreadyViolated) continue;

    let violated = false;

    switch (rule.type) {
      case "time_limit":
        if (state.activeCamera === rule.camera && (state.cameraWatchTime[rule.camera] || 0) >= rule.limit) {
          violated = true;
        }
        break;
      case "camera_restrict":
        if (rule.phase && state.currentPhase === rule.phase && state.activeCamera === rule.camera) {
          violated = true;
        }
        if (rule.timeLimit && state.elapsedTime <= rule.timeLimit && state.activeCamera === rule.camera) {
          violated = true;
        }
        break;
      case "switch_interval":
        if ((state.elapsedTime - state.lastSwitchTimestamp) > rule.limit && state.elapsedTime > rule.limit) {
          violated = true;
        }
        break;
      case "no_switch_phase":
        if (state.currentPhase === rule.phase) {
          const switched = state.cameraSwitchCount > (state._phaseSwitchCount || 0);
          if (switched) violated = true;
        }
        break;
      case "no_switch_during_anomaly": {
        const hasActive = state.activeAnomalies.some(a => !a.detected);
        const switched = state.cameraSwitchCount > (state._prevRuleSwitchCount || 0);
        if (hasActive && switched) violated = true;
        break;
      }
      case "cycle_all": {
        const cameras = scenario.cameras.map(c => c.id);
        const now = state.elapsedTime;
        const allVisitedRecently = cameras.every(c => {
          const lastVisit = state.allCamerasVisited[c];
          return lastVisit && (now - lastVisit) <= rule.limit;
        });
        if (!allVisitedRecently && state.elapsedTime > rule.limit) {
          violated = true;
        }
        break;
      }
    }

    if (violated) {
      newState.ruleViolations.push({
        ruleId: rule.id,
        ruleText: rule.text,
        time: newState.elapsedTime,
      });
      // Delay log delivery for unreliability effect
      const logDelay = state.anomalyLevel >= 2 ? Math.floor(Math.random() * 6) + 2 : 0;
      const logEntry = {
        time: newState.elapsedTime,
        type: "violation",
        message: `PROTOCOL VIOLATION: ${rule.text}`,
        phase: newState.currentPhase,
        deliverAt: newState.elapsedTime + logDelay,
      };
      if (logDelay > 0) {
        newState.pendingLogs = [...(newState.pendingLogs || []), logEntry];
      } else {
        newState.logs.push({ ...logEntry });
      }
    }
  }

  // Track switch count for no_switch rules
  newState._prevRuleSwitchCount = state.cameraSwitchCount;

  return newState;
}

// ==========================================
// EVENT PROCESSING
// ==========================================
function processEvents(state, scenario) {
  const newState = { ...state };
  newState.logs = [...state.logs];
  newState.pendingLogs = [...(state.pendingLogs || [])];
  newState.activeAnomalies = [...state.activeAnomalies];
  newState.fakeAnomalies = [...(state.fakeAnomalies || [])];
  newState.peripheralEvents = { ...(state.peripheralEvents || {}) };

  // Scale for dynamic difficulty
  const mult = state.difficultyMultiplier || 1;

  for (const event of scenario.events) {
    if (event.time !== state.elapsedTime) continue;

    // Delayed log delivery (unreliable logging system)
    const baseDelay = state.anomalyLevel >= 2 ? 3 + Math.floor(Math.random() * 5) : 0;
    const logEntry = {
      time: event.time,
      type: event.type === "fake_anomaly" ? "normal" : event.type,
      message: event.description,
      camera: event.camera,
      phase: newState.currentPhase,
      deliverAt: state.elapsedTime + baseDelay,
    };

    if (baseDelay > 0) {
      newState.pendingLogs.push(logEntry);
    } else {
      newState.logs.push({ ...logEntry });
    }

    if (event.type === "fake_anomaly") {
      // Fake anomalies — visual only, no real detection needed
      newState.fakeAnomalies.push({
        camera: event.camera,
        appearedAt: state.elapsedTime,
        description: event.description,
      });
      continue;
    }

    if (event.type === "anomaly" && event.detectable) {
      // Peripheral events show as edge flashes on non-focused feeds
      if (event.peripheral) {
        newState.peripheralEvents[event.camera] = {
          camera: event.camera,
          time: state.elapsedTime,
        };
      }

      // Adjust time window based on dynamic difficulty and chosen difficulty level
      const diffMult = (state.diffWindowMult || 1.0);
      const adjustedWindow = event.timeWindow
        ? Math.max(4, Math.floor((event.timeWindow * diffMult) / mult))
        : Math.round(15 * diffMult);

      newState.activeAnomalies.push({
        ...event,
        appearedAt: state.elapsedTime,
        detected: false,
        timeWindow: adjustedWindow,
      });
    }
  }

  return newState;
}

// ==========================================
// PLAYER ACTIONS
// ==========================================
export function switchCamera(state, cameraId) {
  if (!state.isRunning) return state;
  return {
    ...state,
    activeCamera: cameraId,
    focusedCamera: cameraId,
    cameraWatchTime: { ...state.cameraWatchTime, [cameraId]: 0 },
    lastSwitchTimestamp: state.elapsedTime,
    cameraSwitchCount: state.cameraSwitchCount + 1,
    allCamerasVisited: { ...state.allCamerasVisited, [cameraId]: state.elapsedTime },
  };
}

export function reportAnomaly(state, targetCamera) {
  if (!state.isRunning) return state;
  const newState = { ...state };
  newState.activeAnomalies = [...state.activeAnomalies];
  newState.fakeAnomalies = [...(state.fakeAnomalies || [])];
  newState.detectedAnomalies = [...state.detectedAnomalies];
  newState.logs = [...state.logs];
  newState.anomalyTimeWindows = { ...state.anomalyTimeWindows };

  const camToCheck = targetCamera || state.activeCamera;

  // Check if reporting a fake anomaly (penalize)
  const fakeOnCam = newState.fakeAnomalies.find(a => a.camera === camToCheck);
  if (fakeOnCam && !newState.activeAnomalies.some(a => a.camera === camToCheck && !a.detected)) {
    newState.fakeAnomalies = newState.fakeAnomalies.filter(a => a !== fakeOnCam);
    newState.incorrectReports = (state.incorrectReports || 0) + 1;
    newState.logs.push({
      time: state.elapsedTime,
      type: "false_report",
      message: "FALSE REPORT: Sensor artifact misidentified as anomaly. Score penalty applied.",
      phase: newState.currentPhase,
    });
    newState.score = (state.score || 0) - 20;
    return newState;
  }

  // Real anomaly detection — check current focused camera first, then any
  const detectableOnCam = newState.activeAnomalies.filter(a => a.camera === camToCheck && !a.detected);
  const detectable = detectableOnCam.length > 0 ? detectableOnCam : newState.activeAnomalies.filter(a => !a.detected);

  if (detectable.length > 0) {
    const anomaly = detectable[0];
    anomaly.detected = true;
    newState.detectedAnomalies.push(anomaly);
    newState.activeAnomalies = newState.activeAnomalies.filter(a => a !== anomaly);
    delete newState.anomalyTimeWindows[anomaly.camera];
    newState.consecutiveMisses = 0;
    // Speed bonus
    const age = state.elapsedTime - anomaly.appearedAt;
    const speedBonus = anomaly.timeWindow ? Math.max(0, Math.floor((anomaly.timeWindow - age) * 5)) : 0;
    newState.score = (state.score || 0) + 100 + speedBonus;
    newState.logs.push({
      time: state.elapsedTime,
      type: "detection",
      message: `ANOMALY CONFIRMED: ${anomaly.description}${speedBonus > 0 ? ` (+${speedBonus} speed bonus)` : ""}`,
      phase: newState.currentPhase,
    });
  } else {
    newState.incorrectReports = (state.incorrectReports || 0) + 1;
    newState.logs.push({
      time: state.elapsedTime,
      type: "false_report",
      message: "FALSE REPORT: No anomaly detected on current feed.",
      phase: newState.currentPhase,
    });
    newState.score = (state.score || 0) - 10;
  }

  return newState;
}

export function terminateExperiment(state) {
  return {
    ...state,
    isRunning: false,
    isTerminated: true,
    outcome: calculateOutcome({ ...state, isTerminated: true }),
  };
}

// ==========================================
// OUTCOME CALCULATION
// ==========================================
function calculateOutcome(state) {
  if (state.observerRisk >= 100) return "compromised";
  if (state.systemStability <= 0) return "compromised";
  if (state.isTerminated && state.anomalyLevel >= 3) return "failed";
  if (state.isTerminated && state.anomalyLevel < 3) return "contained";
  if (state.ruleViolations.length <= 1 && state.missedAnomalies.length <= 2) return "contained";
  if (state.ruleViolations.length <= 4 && state.detectedAnomalies.length >= 2) return "contained";
  if (state.anomalyLevel >= 4) return "compromised";
  return "failed";
}

// ==========================================
// FEED DESCRIPTION GENERATOR
// ==========================================
export function getCameraFeedDescription(state, scenario, cameraId) {
  const camera = scenario.cameras.find(c => c.id === cameraId);
  if (!camera) return { text: "NO SIGNAL", status: "offline" };

  const activeAnomaly = state.activeAnomalies.find(a => a.camera === cameraId && !a.detected);

  const pastEvents = scenario.events.filter(e => e.camera === cameraId && e.time <= state.elapsedTime && e.type !== "fake_anomaly");
  const latestEvent = pastEvents[pastEvents.length - 1];

  if (state.anomalyLevel >= 3 && cameraId === "cam_d") {
    return {
      text: "F̷E̵E̶D̸ ̵C̶O̶R̸R̵U̷P̵T̴E̸D̶",
      status: "corrupted",
      detail: "Signal integrity compromised.",
    };
  }

  if (activeAnomaly) {
    return {
      text: activeAnomaly.description,
      status: "anomaly",
      detail: `⚠ Anomaly on ${camera.label}`,
      anomalyType: activeAnomaly.anomalyType,
    };
  }

  if (latestEvent) {
    return {
      text: latestEvent.description,
      status: latestEvent.type === "anomaly" ? "post_anomaly" : "normal",
      detail: camera.position,
    };
  }

  return {
    text: "Monitoring... No activity.",
    status: "normal",
    detail: camera.position,
  };
}

// ==========================================
// LOG CORRUPTION (at high anomaly levels)
// ==========================================
export function getCorruptedLogs(logs, anomalyLevel) {
  if (anomalyLevel < 2) return logs;

  return logs.map((log) => {
    if (log.corrupted) return log;
    if (anomalyLevel >= 4 && Math.random() < 0.25) {
      const corruptions = [
        "Y̶O̵U̷ ̸A̵R̷E̶ ̸B̶E̸I̶N̸G̷ ̴W̸A̶T̸C̵H̸E̷D̸",
        "THIS LOG DOES NOT EXIST",
        "OBSERVER IS THE SUBJECT",
        `[REDACTED]`,
        "THE ROOM WAS NEVER EMPTY",
      ];
      return { ...log, message: corruptions[Math.floor(Math.random() * corruptions.length)], corrupted: true };
    }
    if (anomalyLevel >= 3 && Math.random() < 0.12) {
      return { ...log, time: log.time + Math.floor(Math.random() * 60) - 30, corrupted: true };
    }
    if (log.contradicted) {
      return { ...log, type: "contradiction" };
    }
    return log;
  });
}