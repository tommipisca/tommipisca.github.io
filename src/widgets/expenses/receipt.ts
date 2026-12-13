export interface Item {
  name: string;
  cents: number;
}

export interface Receipt {
  /** How many items are no longer listed, but still count in the total. */
  earlier: number;
  lines: Item[];
  total: string;
}

const MAX_LINES = 4;
const COFFEE: Item = { name: "Coffee", cents: 130 };
const PURCHASES: readonly Item[] = [
  COFFEE,
  { name: "Train", cents: 640 },
  { name: "Book", cents: 1800 },
  { name: "Lunch", cents: 750 },
];

export const FIRST_ITEMS: readonly Item[] = [COFFEE];

const format = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

export function euros(cents: number): string {
  return format.format(cents / 100);
}

/** The purchase that follows the given number of items. */
export function nextItem(count: number): Item {
  return PURCHASES[count % PURCHASES.length] ?? COFFEE;
}

export function receipt(items: readonly Item[]): Receipt {
  const lines = items.slice(-MAX_LINES);
  return {
    earlier: items.length - lines.length,
    lines,
    total: euros(items.reduce((sum, { cents }) => sum + cents, 0)),
  };
}
