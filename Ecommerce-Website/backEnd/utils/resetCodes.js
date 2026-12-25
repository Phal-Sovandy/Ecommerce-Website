import crypto from "node:crypto";

const CODE_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

// Kept in memory: codes are lost on restart and are not shared between
// processes. Move this to the database before running several instances.
const codes = new Map();

const hash = (code) => crypto.createHash("sha256").update(code).digest();

// Returns a new 6-digit code, or null if one was sent too recently or the
// account is locked after too many wrong guesses.
export function issueCode(accountKey, now = Date.now()) {
  const current = codes.get(accountKey);
  const active = current && current.expiresAt > now;

  if (
    active &&
    (current.attempts >= MAX_ATTEMPTS ||
      now - current.issuedAt < RESEND_COOLDOWN_MS)
  ) {
    return null;
  }

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  codes.set(accountKey, {
    hash: hash(code),
    issuedAt: now,
    expiresAt: now + CODE_TTL_MS,
    // Carried over so that requesting new codes does not grant more guesses.
    attempts: active ? current.attempts : 0,
  });
  return code;
}

// Checks a code. A correct code can only be used once.
export function consumeCode(accountKey, code, now = Date.now()) {
  const current = codes.get(accountKey);
  if (!current) return false;
  if (current.expiresAt <= now) {
    codes.delete(accountKey);
    return false;
  }
  if (current.attempts >= MAX_ATTEMPTS) return false;

  if (!crypto.timingSafeEqual(current.hash, hash(code))) {
    current.attempts += 1;
    return false;
  }
  codes.delete(accountKey);
  return true;
}
