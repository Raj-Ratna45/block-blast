import { useState, type CSSProperties, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";

import { GUEST_EMAIL, logIn, saveSession, signUp, type Session } from "@/lib/block-blast-auth";

type Mode = "login" | "signup";

type Tile = {
  left?: string;
  right?: string;
  top: string;
  size: number;
  rot: number;
  color: string;
  delay: string;
};

const TILES: Tile[] = [
  { left: "3%", top: "9%", size: 62, rot: -14, color: "#2563eb", delay: "-0.4s" },
  { left: "13%", top: "67%", size: 46, rot: 10, color: "#16a34a", delay: "-1.6s" },
  { left: "2%", top: "41%", size: 30, rot: 18, color: "#f59e0b", delay: "-2.8s" },
  { left: "21%", top: "23%", size: 22, rot: -8, color: "#ec4899", delay: "-3.5s" },
  { right: "4%", top: "13%", size: 58, rot: 16, color: "#a855f7", delay: "-0.9s" },
  { right: "14%", top: "43%", size: 34, rot: -12, color: "#0ea5e9", delay: "-2.1s" },
  { right: "3%", top: "71%", size: 50, rot: 8, color: "#ef4444", delay: "-3.2s" },
  { right: "23%", top: "84%", size: 24, rot: -20, color: "#22c55e", delay: "-4.1s" },
  { left: "27%", top: "88%", size: 20, rot: 14, color: "#eab308", delay: "-4.6s" },
  { left: "35%", top: "5%", size: 18, rot: -6, color: "#22d3ee", delay: "-1.2s" },
  { right: "31%", top: "4%", size: 16, rot: 22, color: "#f97316", delay: "-2.4s" },
  { left: "7%", top: "89%", size: 16, rot: -18, color: "#8b5cf6", delay: "-3.8s" },
];

export function BlockBlastAuth({ onAuthed }: { onAuthed: (session: Session) => void }) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result =
      mode === "login" ? logIn({ email, password }) : signUp({ name, email, password });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onAuthed(result.session);
  };

  const playAsGuest = () => {
    const guest: Session = { name: "Guest", email: GUEST_EMAIL };
    saveSession(guest);
    onAuthed(guest);
  };

  return (
    <main className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_50%_38%,#1c4bb0_0%,#0d2360_46%,#04091f_100%)] px-4 py-8 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[38%] left-1/2 size-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/25 blur-[90px]" />
        <div className="absolute top-[52%] left-1/2 size-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-500/20 blur-[70px]" />
        {TILES.map((tile, i) => (
          <div
            key={i}
            className="float-tile absolute rounded-[10px]"
            style={
              {
                left: tile.left,
                right: tile.right,
                top: tile.top,
                width: tile.size,
                height: tile.size,
                animationDelay: tile.delay,
                "--rot": `${tile.rot}deg`,
                backgroundColor: tile.color,
                backgroundImage:
                  "linear-gradient(160deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.08) 38%, rgba(0,0,0,0.35) 100%)",
                boxShadow: `0 8px 18px -8px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.5)`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="login-panel relative my-auto flex w-full max-w-[420px] flex-col items-center rounded-[30px] px-4 py-5 sm:px-5">
        <div className="relative z-10 flex w-full max-w-[360px] flex-col items-center">
          <p className="text-[11px] font-black tracking-[0.55em] text-cyan-200/70 uppercase">
            Block
          </p>
          <h1 className="bg-linear-to-b from-amber-200 via-amber-400 to-orange-600 bg-clip-text text-5xl font-black tracking-tight text-transparent italic drop-shadow-[0_5px_0_rgba(0,0,0,0.35)]">
            BLAST
          </h1>
          <p className="mt-2 text-[10px] tracking-[0.22em] text-white/45 uppercase">
            Fill the board · clear the lines
          </p>

          <div className="mt-6 w-full rounded-3xl border border-white/12 bg-white/[0.06] p-5 shadow-[0_30px_70px_-32px_rgba(0,0,0,0.95)] backdrop-blur-xl">
            <div
              role="tablist"
              aria-label="Account"
              className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-white/5 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => switchMode("login")}
                className={`rounded-full py-2 text-sm font-semibold transition ${
                  mode === "login" ? "bg-[#ff5d8f] text-white" : "text-white/55 hover:text-white"
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => switchMode("signup")}
                className={`rounded-full py-2 text-sm font-semibold transition ${
                  mode === "signup" ? "bg-[#ff5d8f] text-white" : "text-white/55 hover:text-white"
                }`}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={submit} className="flex flex-col gap-3">
              {mode === "signup" && (
                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/35"
                    aria-hidden="true"
                  />
                  <input
                    aria-label="Name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-3 pl-10 text-sm text-white placeholder:text-white/30 focus:border-cyan-300/60 focus:outline-none"
                  />
                </div>
              )}

              <div className="relative">
                <Mail
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/35"
                  aria-hidden="true"
                />
                <input
                  aria-label="Email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-3 pl-10 text-sm text-white placeholder:text-white/30 focus:border-cyan-300/60 focus:outline-none"
                />
              </div>

              <div className="relative">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/35"
                  aria-hidden="true"
                />
                <input
                  aria-label="Password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-11 pl-10 text-sm text-white placeholder:text-white/30 focus:border-cyan-300/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1.5 text-white/40 transition hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {error && (
                <p role="alert" className="text-xs leading-relaxed text-rose-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-1 rounded-full bg-[#ff5d8f] py-3 font-bold text-white shadow-[0_14px_34px_-16px_#ff5d8f] transition hover:brightness-110"
              >
                {mode === "login" ? "Log in" : "Create account"}
              </button>
            </form>

            <div className="my-3 flex items-center gap-3 text-[10px] tracking-[0.22em] text-white/30 uppercase">
              <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
              or
              <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
            </div>

            <button
              type="button"
              onClick={playAsGuest}
              className="w-full rounded-full border border-white/15 py-2.5 text-sm font-semibold text-white/80 transition hover:border-cyan-300/50 hover:bg-white/5 hover:text-white"
            >
              Play as guest
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
