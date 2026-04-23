import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Coins, Lightbulb, Trophy, X, LogIn, UserPlus } from "lucide-react";
import { getAccount, createAccount, deleteAccount, getRank } from "@/lib/account";

export default function AccountPanel({ onAccountChange }) {
  const [account, setAccount] = useState(() => getAccount());
  const [showCreate, setShowCreate] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");

  const handleCreate = () => {
    if (!username.trim() || username.trim().length < 2) {
      setError("Callsign must be at least 2 characters.");
      return;
    }
    const acc = createAccount(username);
    setAccount(acc);
    setShowCreate(false);
    setUsername("");
    setError("");
    onAccountChange?.(acc);
  };

  const handleDelete = () => {
    deleteAccount();
    setAccount(null);
    setShowPanel(false);
    onAccountChange?.(null);
  };

  const rank = account ? getRank(account.totalScore) : null;

  if (!account) return null;

  return (
    <div className="relative">
      {/* Toggle button — only shown when account exists */}
      <button
        onClick={() => setShowPanel(p => !p)}
        className="flex items-center gap-2 font-mono text-xs px-3 py-2 border border-primary/40 text-primary hover:bg-primary/10 transition-all"
      >
        <User className="w-3.5 h-3.5" />
        {account.username}
      </button>

      {/* Account info panel */}
      <AnimatePresence>
        {showPanel && account && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute right-0 top-full mt-2 w-72 bg-card border border-border p-4 z-50 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="font-mono text-sm text-foreground font-semibold">{account.username}</span>
                <div className={`font-mono text-xs mt-0.5 ${rank.color}`}>{rank.label}</div>
              </div>
              <button onClick={() => setShowPanel(false)}>
                <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="border border-border p-2 text-center">
                <Trophy className="w-3.5 h-3.5 text-yellow-400 mx-auto mb-1" />
                <div className="font-mono text-xs font-bold text-foreground">{account.totalScore}</div>
                <div className="font-mono text-[10px] text-muted-foreground">TOTAL</div>
              </div>
              <div className="border border-border p-2 text-center">
                <Coins className="w-3.5 h-3.5 text-yellow-500 mx-auto mb-1" />
                <div className="font-mono text-xs font-bold text-foreground">{account.coins}</div>
                <div className="font-mono text-[10px] text-muted-foreground">COINS</div>
              </div>
              <div className="border border-border p-2 text-center">
                <Lightbulb className="w-3.5 h-3.5 text-primary mx-auto mb-1" />
                <div className="font-mono text-xs font-bold text-foreground">{account.hints}</div>
                <div className="font-mono text-[10px] text-muted-foreground">HINTS</div>
              </div>
            </div>

            <div className="mb-4">
              <div className="font-mono text-xs text-muted-foreground mb-2">SESSIONS: {account.sessionHistory.length}</div>
              {account.sessionHistory.slice(0, 3).map((s, i) => (
                <div key={i} className="flex justify-between font-mono text-[10px] text-muted-foreground py-1 border-b border-border/50">
                  <span>{s.scenarioId?.replace("_", " ").toUpperCase().slice(0, 14)}</span>
                  <span className={s.result === "contained" ? "text-primary" : s.result === "compromised" ? "text-accent" : "text-yellow-400"}>
                    {s.score > 0 ? `+${s.score}` : s.score}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={handleDelete}
              className="w-full font-mono text-xs py-1.5 text-muted-foreground/50 hover:text-accent transition-colors text-center"
            >
              Delete Profile
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}