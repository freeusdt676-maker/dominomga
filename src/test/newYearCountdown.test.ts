import { describe, expect, it } from "vitest";
import { newYearCountdown, NEW_YEAR_2027 } from "@/lib/newYearCountdown";

describe("New Year 2027 Madagascar countdown", () => {
  it("counts down to midnight in Madagascar, not UTC midnight", () => {
    expect(newYearCountdown(Date.parse("2026-12-31T20:59:59Z"))).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 1, complete: false });
  });
  it("splits days, hours, minutes and seconds", () => {
    expect(newYearCountdown(NEW_YEAR_2027 - 90061000)).toEqual({ days: 1, hours: 1, minutes: 1, seconds: 1, complete: false });
  });
  it("celebrates at midnight without negative values afterwards", () => {
    for (const now of [NEW_YEAR_2027, NEW_YEAR_2027 + 100000]) {
      expect(newYearCountdown(now)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, complete: true });
    }
  });
});