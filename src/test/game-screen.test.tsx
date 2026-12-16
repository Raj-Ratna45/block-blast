import { QueryClient } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OverScreen } from "@/components/game/OverScreen";
import { startRun } from "@/components/game/engine";
import { routeTree } from "@/routeTree.gen";

/** Renders the real /game route so router context, Link and head() all work. */
async function renderGame() {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/game"] }),
    context: { queryClient: new QueryClient() },
  });
  await router.load();
  render(<RouterProvider router={router} />);
}

describe("Shabd Khel screens", () => {
  it("opens on the menu and starts a Marathi run by default", async () => {
    await renderGame();
    expect(await screen.findByRole("heading", { name: "Shabd Khel" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Start game/i }));

    const tiles = await screen.findAllByRole("button", { name: /Add letter/i });
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles[0]).toHaveAttribute("lang", "mr");
    expect(screen.getByRole("button", { name: /^Menu$/ })).toBeInTheDocument();
  });

  it("switches the word pack before a run starts", async () => {
    await renderGame();
    await screen.findByRole("heading", { name: "Shabd Khel" });

    const english = screen.getByRole("button", { name: /English words/i });
    fireEvent.click(english);
    expect(english).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByRole("button", { name: /Start game/i }));
    const tiles = screen.getAllByRole("button", { name: /Add letter/i });
    expect(tiles[0]).toHaveAttribute("lang", "en");
  });

  it("solves a word using hints and awards points", async () => {
    await renderGame();
    await screen.findByRole("heading", { name: "Shabd Khel" });
    fireEvent.click(screen.getByRole("button", { name: /Start game/i }));

    const hint = await screen.findByRole("button", { name: /Hint/i });
    for (let press = 0; press < 12; press += 1) {
      if (screen.queryByText(/Correct!/)) break;
      fireEvent.click(hint);
    }

    expect(await screen.findByText(/Correct! \+\d+ points/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Hint/i })).toBeDisabled();
  });

  it("shows the game-over screen with a replay action", () => {
    const state = {
      ...startRun("english", () => 0.42),
      screen: "gameOver" as const,
      score: 1240,
      solved: 5,
      level: 2,
      bestStreak: 3,
    };
    const onRestart = vi.fn();

    render(
      <OverScreen
        state={state}
        best={{ score: 980, level: 2 }}
        isNewBest
        onNext={vi.fn()}
        onRestart={onRestart}
        onMenu={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Out of lives" })).toBeInTheDocument();
    expect(screen.getByText("New personal best")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Play again/i }));
    expect(onRestart).toHaveBeenCalledTimes(1);
  });

  it("offers the next level after clearing a level", () => {
    const state = {
      ...startRun("marathi", () => 0.3),
      screen: "levelComplete" as const,
      score: 2100,
      level: 3,
      levelBonus: 350,
      lives: 4,
    };
    const onNext = vi.fn();

    render(
      <OverScreen
        state={state}
        best={{ score: 2100, level: 3 }}
        isNewBest={false}
        onNext={onNext}
        onRestart={vi.fn()}
        onMenu={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Beautifully done" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next level/i }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
