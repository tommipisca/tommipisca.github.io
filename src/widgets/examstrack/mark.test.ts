import { expect, test } from "vitest";
import { projectedMark } from "./mark";

test.each([
  [18, "95.3"],
  [24, "97.8"],
  [27, "99.0"],
  [28, "99.4"],
  [30, "100.2"],
])("a %i leads to %s", (grade, mark) => {
  expect(projectedMark(grade)).toBe(mark);
});
