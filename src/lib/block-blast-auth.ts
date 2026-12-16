/**
 * Local, device-only accounts for Block Blast.
 *
 * There is no backend for this game, so accounts live in localStorage. The
 * password is stored as a cheap digest (not a real KDF) purely to avoid keeping
 * raw passwords around — this is a demo login, not production auth.
 */
export type Session = { name: string; email: string };

type Account = Session & { hash: string };
type Result = { ok: true; session: Session } | { ok: false; error: string };

const ACCOUNTS_KEY = "block-blast:accounts";
const SESSION_KEY = "block-blast:session";
/** Guests share one local identity, so their stored best is reset on each entry. */
export const GUEST_EMAIL = "guest@blockblast.local";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function digest(email: string, password: string): string {
  const input = `${email.toLowerCase()}:${password}`;
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function readAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Account[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: Account[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    /* storage can be unavailable in private mode */
  }
}

export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session> | null;
    if (!parsed || typeof parsed.email !== "string" || typeof parsed.name !== "string") return null;
    return { name: parsed.name, email: parsed.email };
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* storage can be unavailable in private mode */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage can be unavailable in private mode */
  }
}

export function signUp(input: { name: string; email: string; password: string }): Result {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (name.length < 2) return { ok: false, error: "Enter your name (at least 2 characters)." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (input.password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }

  const accounts = readAccounts();
  if (accounts.some((account) => account.email === email)) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const session: Session = { name, email };
  accounts.push({ ...session, hash: digest(email, input.password) });
  writeAccounts(accounts);
  saveSession(session);
  return { ok: true, session };
}

export function logIn(input: { email: string; password: string }): Result {
  const email = input.email.trim().toLowerCase();

  if (!EMAIL_RE.test(email)) return { ok: false, error: "Enter a valid email address." };

  const account = readAccounts().find((item) => item.email === email);
  if (!account) return { ok: false, error: "No account found for this email. Sign up first." };
  if (account.hash !== digest(email, input.password)) {
    return { ok: false, error: "Incorrect password. Try again." };
  }

  const session: Session = { name: account.name, email: account.email };
  saveSession(session);
  return { ok: true, session };
}
