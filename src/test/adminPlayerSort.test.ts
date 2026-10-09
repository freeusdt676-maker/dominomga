import { describe, expect, it } from "vitest";
import { sortAdminPlayers, type PlayerSort } from "@/lib/adminPlayerSort";

const players = [
  { player_number: 540, mvola_name: "Zafy", _balance: 500, created_at: "2026-10-01" },
  { player_number: 541, mvola_name: "Andry", _balance: 12000, created_at: "2026-10-09" },
  { player_number: 20, mvola_name: "Émile", _balance: 0, created_at: "2026-01-01" },
];

describe("Admin player display sorting", () => {
  it.each<[PlayerSort, number[]]>([
    ["name", [541, 20, 540]],
    ["balance-desc", [541, 540, 20]],
    ["balance-asc", [20, 540, 541]],
    ["newest", [541, 540, 20]],
    ["oldest", [20, 540, 541]],
    ["id-asc", [20, 540, 541]],
    ["id-desc", [541, 540, 20]],
  ])("sorts by %s without changing IDs, balances or source order", (sort, expected) => {
    const original = structuredClone(players);
    expect(sortAdminPlayers(players, sort).map(p => p.player_number)).toEqual(expected);
    expect(players).toEqual(original);
  });

  it("works on search results and uses IDs to break equal-value ties", () => {
    const filtered = players.filter(p => p._balance > 0);
    expect(sortAdminPlayers(filtered, "name").map(p => p.player_number)).toEqual([541, 540]);
    expect(sortAdminPlayers([{ player_number: 541, _balance: 0 }, { player_number: 540, _balance: 0 }], "balance-asc").map(p => p.player_number)).toEqual([540, 541]);
  });
});