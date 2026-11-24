import { describe, expect, it } from "vitest";
import { activeGameTypes, isActiveGameType } from "@/lib/activeGames";

describe("Available games", () => {
  it("removes Ludo from playable and live game choices", () => {
    expect(isActiveGameType("ludo")).toBe(false);
  });

  it("removes Crash MGA from playable and live game choices", () => {
    expect(isActiveGameType("crash")).toBe(false);
  });

  it("keeps Domino and Pétanque available", () => {
    expect(activeGameTypes).toEqual(["domino", "petanque"]);
    expect(isActiveGameType("domino")).toBe(true);
    expect(isActiveGameType("petanque")).toBe(true);
  });
});