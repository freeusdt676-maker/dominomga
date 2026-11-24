/** Games available for play and live viewing; historical money records stay intact. */
export const activeGameTypes = ["domino", "petanque"] as const;
export type ActiveGameType = (typeof activeGameTypes)[number];

export function isActiveGameType(value: string): value is ActiveGameType {
  return activeGameTypes.some((game) => game === value);
}