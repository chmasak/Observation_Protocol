// ==========================================
// OPTIONAL ACCOUNT SYSTEM (localStorage)
// No auth required — fully client-side
// ==========================================

const ACCOUNT_KEY = "obs_protocol_account";

function persist(data) {
  const str = JSON.stringify(data);
  try { localStorage.setItem(ACCOUNT_KEY, str); } catch {}
  try { sessionStorage.setItem(ACCOUNT_KEY, str); } catch {}
}

export function getAccount() {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY) || sessionStorage.getItem(ACCOUNT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function createAccount(username) {
  const account = {
    username: username.trim().slice(0, 20),
    createdAt: Date.now(),
    totalScore: 0,
    coins: 5, // starter coins
    hints: 3, // starter hints
    sessionHistory: [],
    badges: [],
  };
  persist(account);
  return account;
}

export function saveSession(sessionData) {
  const account = getAccount();
  if (!account) return null;

  const { score, result, scenarioId, detected, missed, violations } = sessionData;

  // Coins earned: base 2 + bonus for good results
  let coinsEarned = 2;
  if (result === "contained") coinsEarned += 3;
  if (detected >= 3) coinsEarned += 2;
  if (violations === 0) coinsEarned += 2;

  // Hints: earn 1 hint every 3 sessions
  const hintEarned = account.sessionHistory.length % 3 === 2 ? 1 : 0;

  const updatedAccount = {
    ...account,
    totalScore: (account.totalScore || 0) + Math.max(0, score),
    coins: (account.coins || 0) + coinsEarned,
    hints: (account.hints || 0) + hintEarned,
    sessionHistory: [
      {
        scenarioId,
        score,
        result,
        detected,
        missed,
        violations,
        playedAt: Date.now(),
        coinsEarned,
      },
      ...(account.sessionHistory || []).slice(0, 19), // keep last 20
    ],
  };

  persist(updatedAccount);
  return { coinsEarned, hintEarned, updatedAccount };
}

export function useHint(account) {
  if (!account || account.hints <= 0) return null;
  const updated = { ...account, hints: account.hints - 1 };
  persist(updated);
  return updated;
}

export function deleteAccount() {
  try { localStorage.removeItem(ACCOUNT_KEY); } catch {}
  try { sessionStorage.removeItem(ACCOUNT_KEY); } catch {}
}

export function getRank(totalScore) {
  if (totalScore >= 2000) return { label: "SENIOR OBSERVER", color: "text-yellow-400" };
  if (totalScore >= 1000) return { label: "FIELD OPERATIVE", color: "text-primary" };
  if (totalScore >= 400) return { label: "JUNIOR RESEARCHER", color: "text-foreground" };
  return { label: "TRAINEE", color: "text-muted-foreground" };
}