// January 1, 2027 at midnight in Madagascar (UTC+3).
export const NEW_YEAR_2027 = Date.parse("2027-01-01T00:00:00+03:00");

export function newYearCountdown(now: number) {
  const seconds = Math.max(0, Math.floor((NEW_YEAR_2027 - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
    complete: now >= NEW_YEAR_2027,
  };
}