import { GUEST_EMAIL, saveSession, type Session } from "../src/lib/block-blast-auth";

export function BlockBlastAuth({ onAuthed }: { onAuthed: (session: Session) => void }) {
  function play() {
    const guest = { name: "Guest", email: GUEST_EMAIL };
    saveSession(guest);
    onAuthed(guest);
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-[#151c39] px-5 text-center text-white">
      <section>
        <p className="text-sm font-bold tracking-widest text-cyan-300">RAJ-RATNA / ARCADE</p>
        <h1 className="my-6 text-6xl font-black tracking-tight">Block Blast</h1>
        <p className="mx-auto max-w-sm text-lg text-slate-200">
          Tap a piece to rotate it. Drag it onto the board to fill rows and columns.
        </p>
        <button onClick={play} className="my-9 cursor-pointer rounded-full bg-amber-300 px-10 py-4 text-xl font-bold text-slate-950 hover:bg-amber-200">
          Play Block Blast
        </button>
        <a className="block text-cyan-200 underline" href="/portfolio/">Back to portfolio</a>
      </section>
    </main>
  );
}
