import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { announceWhenSettled } from "./announce";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

test("announces only the last message, after the pause", () => {
  const region = { textContent: "" };
  const announce = announceWhenSettled(region);
  announce("98.1 out of 110");
  vi.advanceTimersByTime(400);
  announce("97.8 out of 110");
  vi.advanceTimersByTime(599);
  expect(region.textContent).toBe("");
  vi.advanceTimersByTime(1);
  expect(region.textContent).toBe("97.8 out of 110");
});
