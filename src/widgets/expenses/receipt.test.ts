import { expect, test } from "vitest";
import { euros, FIRST_ITEMS, nextItem, receipt } from "./receipt";

test("starts with a coffee", () => {
  expect(receipt(FIRST_ITEMS)).toEqual({
    earlier: 0,
    lines: [{ name: "Coffee", cents: 130 }],
    total: "€1.30",
  });
});

test("goes on with a train, a book, lunch and another coffee", () => {
  expect([1, 2, 3, 4].map(nextItem)).toEqual([
    { name: "Train", cents: 640 },
    { name: "Book", cents: 1800 },
    { name: "Lunch", cents: 750 },
    { name: "Coffee", cents: 130 },
  ]);
});

test("keeps four lines and counts the others", () => {
  const items = [...FIRST_ITEMS];
  while (items.length < 6) items.push(nextItem(items.length));
  const { earlier, lines, total } = receipt(items);
  expect(earlier).toBe(2);
  expect(lines.map(({ name }) => name)).toEqual(["Book", "Lunch", "Coffee", "Train"]);
  expect(total).toBe("€40.90");
});

test("writes large totals", () => {
  expect(euros(123_450)).toBe("€1,234.50");
});
