import { expect, test } from "vitest";
import { clockFace, msToNextMinute } from "./clock";

test.each([
  ["2026-12-13T14:07:00Z", { hourAngle: 93.5, minuteAngle: 42, label: "15:07 in Milan" }],
  // Summer time
  ["2026-07-01T10:00:00Z", { hourAngle: 0, minuteAngle: 0, label: "12:00 in Milan" }],
  // Just after midnight
  ["2026-12-31T23:05:00Z", { hourAngle: 2.5, minuteAngle: 30, label: "00:05 in Milan" }],
])("reads %s in Milan", (instant, face) => {
  expect(clockFace(new Date(instant))).toEqual(face);
});

test("waits for the next minute", () => {
  expect(msToNextMinute(new Date("2026-12-13T14:07:59.250Z"))).toBe(750);
  expect(msToNextMinute(new Date("2026-12-13T14:07:00.000Z"))).toBe(60_000);
});
