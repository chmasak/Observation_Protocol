import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SUBLIMINAL_MESSAGES = [
  "YOU ARE BEING WATCHED",
  "DO NOT LOOK AWAY",
  "IT IS ALREADY HERE",
  "THE OBSERVER BECOMES OBSERVED",
  "YOUR CAMERA IS ON",
  "SOMETHING IS BEHIND YOU",
  "STOP. PLEASE STOP.",
  "IT HAS YOUR FACE",
  "WHO IS WATCHING YOU",
];

// Play a jumpscare sound using Web Audio API
function playJumpscareSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    // Harsh noise burst
    const bufferSize = ctx.sampleRate * 0.4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // Bandpass filter for the "scream" quality
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 800 + Math.random() * 1200;
    filter.Q.value = 0.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.9, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  } catch (_) {}
}

// Play a subtle heartbeat thud
function playHeartbeat() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(60, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch (_) {}
}

// Play a distant knock/bang
function playKnock() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.05));
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.4;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  } catch (_) {}
}

export default function HorrorOverlay({ anomalyLevel, isRunning, audioStarted }) {
  const [jumpscare, setJumpscare] = useState(false);
  const [staticBurst, setStaticBurst] = useState(false);
  const [subliminal, setSubliminal] = useState(null);
  const [glitchTear, setGlitchTear] = useState(false);
  const [redVignette, setRedVignette] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const tearTop = useRef(50);
  const jumpscareCount = useRef(0);
  const jsTimerRef = useRef(null);

  // Schedule jumpscares — rare and escalating
  useEffect(() => {
    if (!isRunning) return;

    const schedule = () => {
      const minDelay = jumpscareCount.current === 0 ? 20000 : 35000;
      const delay = minDelay + Math.random() * 20000;
      jsTimerRef.current = setTimeout(() => {
        // Screen shake + static → jumpscare sound + face flash
        setScreenShake(true);
        setTimeout(() => setScreenShake(false), 400);
        setStaticBurst(true);
        if (audioStarted) playJumpscareSound();
        setTimeout(() => {
          setStaticBurst(false);
          setJumpscare(true);
          jumpscareCount.current += 1;
          setTimeout(() => {
            setJumpscare(false);
            schedule();
          }, 380);
        }, 120);
      }, delay);
    };

    schedule();
    return () => clearTimeout(jsTimerRef.current);
  }, [isRunning, audioStarted]);

  // Subliminal messages — frequency scales with anomaly level
  useEffect(() => {
    if (!isRunning) return;
    const baseInterval = Math.max(5000, 12000 - anomalyLevel * 1500);
    const id = setInterval(() => {
      if (Math.random() < 0.5 + anomalyLevel * 0.1) {
        const msg = SUBLIMINAL_MESSAGES[Math.floor(Math.random() * SUBLIMINAL_MESSAGES.length)];
        setSubliminal(msg);
        setTimeout(() => setSubliminal(null), 100);
      }
    }, baseInterval);
    return () => clearInterval(id);
  }, [isRunning, anomalyLevel]);

  // Glitch tears — scale with anomaly level
  useEffect(() => {
    if (!isRunning || anomalyLevel < 1) return;
    const id = setInterval(() => {
      if (Math.random() < 0.3 + anomalyLevel * 0.15) {
        tearTop.current = Math.random() * 80 + 10;
        setGlitchTear(true);
        if (audioStarted) playKnock();
        setTimeout(() => setGlitchTear(false), 350);
      }
    }, Math.max(3000, 7000 - anomalyLevel * 800));
    return () => clearInterval(id);
  }, [isRunning, anomalyLevel, audioStarted]);

  // Red vignette pulse — higher levels
  useEffect(() => {
    if (!isRunning || anomalyLevel < 2) return;
    const id = setInterval(() => {
      if (Math.random() < 0.4) {
        setRedVignette(true);
        setTimeout(() => setRedVignette(false), 500 + Math.random() * 400);
      }
    }, 4000);
    return () => clearInterval(id);
  }, [isRunning, anomalyLevel]);

  // Heartbeat at high anomaly level
  useEffect(() => {
    if (!isRunning || !audioStarted || anomalyLevel < 3) return;
    const id = setInterval(() => {
      playHeartbeat();
      setTimeout(() => playHeartbeat(), 350);
    }, 1800);
    return () => clearInterval(id);
  }, [isRunning, audioStarted, anomalyLevel]);

  return (
    <>
      {/* Screen shake wrapper — apply to body via class */}
      <style>{screenShake ? `
        @keyframes shake {
          0%,100%{transform:translate(0,0)}
          20%{transform:translate(-4px,3px)}
          40%{transform:translate(4px,-3px)}
          60%{transform:translate(-3px,-4px)}
          80%{transform:translate(3px,4px)}
        }
        body { animation: shake 0.4s linear; }
      ` : ""}</style>

      {/* Static burst */}
      {staticBurst && (
        <div className="fixed inset-0 z-[200] pointer-events-none"
          style={{
            background: "repeating-linear-gradient(0deg,rgba(255,255,255,0.06) 0px,rgba(0,0,0,0.35) 2px,rgba(255,255,255,0.03) 4px)",
          }}
        />
      )}

      {/* Jumpscare — white flash + noise only, no face */}
      <AnimatePresence>
        {jumpscare && (
          <motion.div
            key="jumpscare"
            className="fixed inset-0 z-[300] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.6, 0] }}
            transition={{ duration: 0.38, times: [0, 0.08, 0.5, 1] }}
            style={{
              background: "repeating-linear-gradient(45deg,rgba(255,255,255,0.08) 0px,rgba(0,0,0,0.6) 3px,rgba(255,255,255,0.04) 6px)",
            }}
          />
        )}
      </AnimatePresence>

      {/* Subliminal flash */}
      {subliminal && (
        <div className="fixed bottom-10 right-10 z-[150] pointer-events-none select-none">
          <span className="font-mono text-xs text-red-500 tracking-widest">{subliminal}</span>
        </div>
      )}

      {/* Glitch tear */}
      <AnimatePresence>
        {glitchTear && (
          <motion.div
            key="tear"
            className="fixed left-0 right-0 pointer-events-none z-[100]"
            style={{ top: `${tearTop.current}%`, height: "2px" }}
            initial={{ opacity: 0, x: "-100%" }}
            animate={{ opacity: [0, 1, 1, 0], x: ["-100%", "0%", "0%", "100%"] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="w-full h-full bg-red-500/70" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Red vignette */}
      <AnimatePresence>
        {redVignette && (
          <motion.div
            key="vignette"
            className="fixed inset-0 pointer-events-none z-[50]"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.22, 0.1, 0.18, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            style={{
              background: "radial-gradient(ellipse at center, transparent 40%, rgba(180,0,0,0.65) 100%)",
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}