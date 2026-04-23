// ==========================================
// HORROR AUDIO ENGINE — Web Audio API
// ==========================================

let audioCtx = null;
let masterGain = null;
let droneOscillators = [];
let staticNode = null;
let staticGain = null;
let humOsc = null;
let humGain = null;
let whisperTimeout = null;
let isInitialized = false;
let currentAnomalyLevel = 0;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);
  }
  return audioCtx;
}

// Low drone oscillators — layered frequencies
function startDrone() {
  const ctx = getCtx();
  const frequencies = [38, 55, 73, 110];
  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = i % 2 === 0 ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    // Slow detune drift for unsettling quality
    osc.detune.setValueAtTime(0, ctx.currentTime);
    osc.detune.linearRampToValueAtTime(12, ctx.currentTime + 8);
    osc.detune.linearRampToValueAtTime(-8, ctx.currentTime + 16);
    gain.gain.setValueAtTime(0.06 / (i + 1), ctx.currentTime);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();
    droneOscillators.push({ osc, gain });
  });
}

// White noise static
function startStatic() {
  const ctx = getCtx();
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.4;
  }
  staticNode = ctx.createBufferSource();
  staticNode.buffer = buffer;
  staticNode.loop = true;

  // Band-pass filter for that "radio static" quality
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(800, ctx.currentTime);
  filter.Q.setValueAtTime(0.5, ctx.currentTime);

  staticGain = ctx.createGain();
  staticGain.gain.setValueAtTime(0.0, ctx.currentTime);

  staticNode.connect(filter);
  filter.connect(staticGain);
  staticGain.connect(masterGain);
  staticNode.start();
}

// Low hum (HVAC / machine-room feel)
function startHum() {
  const ctx = getCtx();
  humOsc = ctx.createOscillator();
  humGain = ctx.createGain();
  humOsc.type = "sawtooth";
  humOsc.frequency.setValueAtTime(60, ctx.currentTime);
  humGain.gain.setValueAtTime(0.02, ctx.currentTime);
  humOsc.connect(humGain);
  humGain.connect(masterGain);
  humOsc.start();
}

// Single whisper-like tone burst (not a voice — just a high-frequency sweep)
function playWhisperTone(pan = 0) {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);

  osc.type = "sine";
  osc.frequency.setValueAtTime(2200, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(180, ctx.currentTime + 1.5);
  gain.gain.setValueAtTime(0.0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.1);
  gain.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 1.5);

  osc.connect(gain);
  gain.connect(panner);
  panner.connect(masterGain);
  osc.start();
  osc.stop(ctx.currentTime + 1.6);
}

// Tension spike — brief silence then a low impact (no jumpscare, just pressure)
function playTensionSpike() {
  const ctx = getCtx();
  // Briefly duck master
  masterGain.gain.cancelScheduledValues(ctx.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.005, ctx.currentTime + 0.3);
  masterGain.gain.linearRampToValueAtTime(getTargetMasterGain(currentAnomalyLevel), ctx.currentTime + 1.2);

  // Then a low impact thud
  setTimeout(() => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(80, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.6);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  }, 900);
}

function getTargetMasterGain(level) {
  return [0.15, 0.22, 0.3, 0.4, 0.5][level] || 0.15;
}

function getStaticGain(level) {
  return [0.0, 0.02, 0.05, 0.1, 0.18][level] || 0.0;
}

// ==========================================
// PUBLIC API
// ==========================================

export function initAudio() {
  if (isInitialized) return;
  isInitialized = true;
  getCtx();
  startDrone();
  startStatic();
  startHum();
  // Fade in master over 3 seconds
  masterGain.gain.linearRampToValueAtTime(0.15, audioCtx.currentTime + 3);
}

export function updateAudioForAnomalyLevel(level) {
  if (!isInitialized || !audioCtx) return;
  currentAnomalyLevel = level;
  const t = audioCtx.currentTime;
  const targetMaster = getTargetMasterGain(level);
  masterGain.gain.cancelScheduledValues(t);
  masterGain.gain.linearRampToValueAtTime(targetMaster, t + 2);

  // Static increases with level
  if (staticGain) {
    staticGain.gain.cancelScheduledValues(t);
    staticGain.gain.linearRampToValueAtTime(getStaticGain(level), t + 1.5);
  }

  // Drone pitch shifts slightly upward with higher threat
  droneOscillators.forEach(({ osc }, i) => {
    const baseFreq = [38, 55, 73, 110][i] || 38;
    osc.frequency.linearRampToValueAtTime(baseFreq + level * 4, t + 3);
  });
}

// Called when anomaly appears — slight audio cue with positional hint
// cameraIndex 0-3 maps roughly to panning
export function playAnomalyCue(cameraIndex = 0, isFake = false) {
  if (!isInitialized || !audioCtx) return;
  // Map camera index to stereo pan: 0=-0.8, 1=-0.3, 2=0.3, 3=0.8
  const panValues = [-0.8, -0.3, 0.3, 0.8];
  const pan = panValues[cameraIndex % 4];
  // Fake anomalies get a slightly different (higher) tone — subtle
  const freq = isFake ? 3200 : 2200;
  playWhisperTone(isFake ? pan * 0.3 : pan);
}

// Occasional silence spikes for tension (call randomly)
export function maybePlayTensionEvent(anomalyLevel) {
  if (!isInitialized || anomalyLevel < 2) return;
  const chance = [0, 0, 0.002, 0.004, 0.007][anomalyLevel] || 0;
  if (Math.random() < chance) {
    playTensionSpike();
  }
}

// Schedule whisper-like tones at random intervals when anomaly level is high
export function scheduleAmbientWhisper(anomalyLevel) {
  if (!isInitialized || anomalyLevel < 2) return;
  clearTimeout(whisperTimeout);
  const minDelay = [0, 0, 12000, 7000, 4000][anomalyLevel] || 12000;
  const delay = minDelay + Math.random() * 6000;
  whisperTimeout = setTimeout(() => {
    const pan = (Math.random() * 2 - 1);
    playWhisperTone(pan);
    scheduleAmbientWhisper(currentAnomalyLevel);
  }, delay);
}

export function stopAudio() {
  clearTimeout(whisperTimeout);
  if (!audioCtx) return;
  masterGain.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + 1.5);
  setTimeout(() => {
    droneOscillators.forEach(({ osc }) => { try { osc.stop(); } catch {} });
    try { staticNode?.stop(); } catch {}
    try { humOsc?.stop(); } catch {}
    droneOscillators = [];
    staticNode = null;
    humOsc = null;
    isInitialized = false;
    audioCtx = null;
  }, 2000);
}