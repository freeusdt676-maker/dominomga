export const playerSortOptions = [
  { value: "newest", label: "Inscription : vao haingana aloha" },
  { value: "oldest", label: "Inscription : taloha aloha" },
  { value: "name", label: "Anarana : A → Z" },
  { value: "balance-desc", label: "Solde : lehibe aloha" },
  { value: "balance-asc", label: "Solde : kely aloha" },
  { value: "id-asc", label: "ID : kely → lehibe" },
  { value: "id-desc", label: "ID : lehibe → kely" },
] as const;

export type PlayerSort = typeof playerSortOptions[number]["value"];
type SortablePlayer = {
  mvola_name?: string | null;
  _balance?: number | null;
  created_at?: string | null;
  player_number?: number | null;
};

const names = new Intl.Collator("fr", { sensitivity: "base", numeric: true });
const registeredAt = (player: SortablePlayer) => {
  const date = Date.parse(player.created_at ?? "");
  return Number.isFinite(date) ? date : 0;
};

export function realAdminPlayers<T extends { user_id: string }, V extends { user_id: string }>(
  players: readonly T[],
  virtualPlayers: readonly V[],
): T[] {
  const virtualIds = new Set(virtualPlayers.map(player => player.user_id));
  return players.filter(player => !virtualIds.has(player.user_id));
}

export function sortAdminPlayers<T extends SortablePlayer>(players: readonly T[], sort: PlayerSort): T[] {
  return [...players].sort((a, b) => {
    const idDifference = (a.player_number ?? Number.MAX_SAFE_INTEGER) - (b.player_number ?? Number.MAX_SAFE_INTEGER);
    let difference = 0;
    switch (sort) {
      case "name": difference = names.compare(a.mvola_name ?? "", b.mvola_name ?? ""); break;
      case "balance-desc": difference = Number(b._balance ?? 0) - Number(a._balance ?? 0); break;
      case "balance-asc": difference = Number(a._balance ?? 0) - Number(b._balance ?? 0); break;
      case "oldest": difference = registeredAt(a) - registeredAt(b); break;
      case "newest": difference = registeredAt(b) - registeredAt(a); break;
      case "id-asc": return idDifference;
      case "id-desc": return -idDifference;
    }
    return difference || idDifference;
  });
}