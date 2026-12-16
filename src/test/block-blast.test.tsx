import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BlockBlast } from "@/components/game/BlockBlast";
import { saveSession } from "@/lib/block-blast-auth";

describe("Block Blast screen", () => {
  beforeEach(() => {
    window.localStorage.clear();
    saveSession({ name: "Tester", email: "tester@example.com" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the board, an empty score and three tray pieces", () => {
    render(<BlockBlast />);

    expect(screen.getByTestId("board")).toBeInTheDocument();
    expect(screen.getByTestId("score")).toHaveTextContent("0");
    expect(screen.getAllByTestId("tray-piece")).toHaveLength(3);
  });

  it("restores the best score from storage", () => {
    window.localStorage.setItem("block-blast-best", "1234");
    render(<BlockBlast />);

    expect(screen.getByTestId("best")).toHaveTextContent("1234");
  });

  it("clears the best score when a guest logs in", () => {
    window.localStorage.setItem("block-blast-best", "1234");
    render(<BlockBlast />);

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: "Quit" }));
    fireEvent.click(screen.getByRole("button", { name: "Play as guest" }));

    expect(screen.getByTestId("best")).toHaveTextContent("0");
    expect(window.localStorage.getItem("block-blast-best")).toBeNull();
  });

  it("starts the game as soon as a player is signed in", () => {
    render(<BlockBlast />);

    expect(screen.getByTestId("board")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Play" })).not.toBeInTheDocument();
    expect(screen.getAllByTestId("tray-piece")).toHaveLength(3);
  });

  it("requires an account before the game and lets a new player sign up", () => {
    window.localStorage.clear();
    render(<BlockBlast />);

    expect(screen.queryByTestId("board")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Sign up" }));
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Asha" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "asha@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret123" } });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(screen.getByTestId("board")).toBeInTheDocument();
    expect(screen.getAllByTestId("tray-piece")).toHaveLength(3);
  });

  it("lets a guest play without creating an account", () => {
    window.localStorage.clear();
    render(<BlockBlast />);

    fireEvent.click(screen.getByRole("button", { name: "Play as guest" }));

    expect(screen.getByTestId("board")).toBeInTheDocument();
    expect(screen.getAllByTestId("tray-piece")).toHaveLength(3);
  });

  it("resets the score when the player signs in again", () => {
    // The board measures its cells, so give every element a fixed size.
    const rect = {
      width: 40,
      height: 40,
      left: 0,
      top: 0,
      right: 40,
      bottom: 40,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(rect);
    render(<BlockBlast />);

    // Drop the first tray piece onto the board: every placement scores.
    const piece = screen.getAllByTestId("tray-piece")[0]!;
    fireEvent(
      piece.firstElementChild!,
      new MouseEvent("pointerdown", { clientX: 12, clientY: 12, bubbles: true }),
    );
    fireEvent(window, new MouseEvent("pointermove", { clientX: 180, clientY: 180 }));
    fireEvent(window, new MouseEvent("pointerup", { clientX: 180, clientY: 180 }));

    expect(Number(screen.getByTestId("score").textContent)).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: "Quit" }));
    fireEvent.click(screen.getByRole("button", { name: "Play as guest" }));

    expect(screen.getByTestId("score")).toHaveTextContent("0");
    expect(screen.getAllByTestId("tray-piece")).toHaveLength(3);
  });

  it("turns a tray piece in place when it is tapped instead of dragged", () => {
    render(<BlockBlast />);

    const piece = screen.getAllByTestId("tray-piece")[0]!;
    const grid = piece.firstElementChild!;

    fireEvent.pointerDown(grid, { clientX: 12, clientY: 12 });
    fireEvent.pointerUp(window, { clientX: 12, clientY: 12 });

    // Nothing was placed and the tray is untouched.
    expect(screen.getByTestId("score")).toHaveTextContent("0");
    expect(screen.getAllByTestId("tray-piece")).toHaveLength(3);
    // The tapped piece was re-rendered to animate its turn.
    expect(piece.isConnected).toBe(false);
  });

  it("opens the pause menu with resume, restart, quit and audio controls", () => {
    render(<BlockBlast />);

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));

    expect(screen.getByRole("dialog", { name: "Pause menu" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Resume" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Restart" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sound" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Help" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "BGM" })).not.toBeInTheDocument();
  });

  it("lets the player replace the tray five times per game", () => {
    render(<BlockBlast />);

    const replace = screen.getByTestId("replace-blocks");
    expect(screen.getByTestId("replace-count")).toHaveTextContent("5");

    for (let left = 4; left >= 0; left -= 1) {
      expect(replace).toBeEnabled();
      fireEvent.click(replace);
      expect(screen.getByTestId("replace-count")).toHaveTextContent(String(left));
      expect(screen.getAllByTestId("tray-piece")).toHaveLength(3);
    }

    expect(replace).toBeDisabled();
    expect(replace).toHaveTextContent("Used");

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: "Restart" }));

    expect(screen.getByTestId("replace-blocks")).toBeEnabled();
    expect(screen.getByTestId("replace-count")).toHaveTextContent("5");
    expect(screen.getByTestId("replace-blocks")).toHaveTextContent("Replace");
  });

  it("remembers the sound preference and resumes", () => {
    render(<BlockBlast />);

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));

    const sound = screen.getByRole("button", { name: "Sound" });
    expect(sound).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(sound);
    expect(sound).toHaveAttribute("aria-pressed", "false");
    expect(window.localStorage.getItem("block-blast-muted")).toBe("1");

    fireEvent.click(screen.getByRole("button", { name: "Resume" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("tray-piece")).toHaveLength(3);
  });

  it("shows the how-to-play help from the menu", () => {
    render(<BlockBlast />);

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: "Help" }));

    expect(screen.getByRole("heading", { name: "How to play" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Got it" }));

    expect(screen.queryByRole("heading", { name: "How to play" })).not.toBeInTheDocument();
  });
});
