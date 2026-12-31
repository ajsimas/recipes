// Search runs in the browser, on the full text of every recipe.

/** Lowercase words with single spaces, and one space in front of the first. */
export function searchable(text: string): string {
  const words = text
    .normalize("NFD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, " ")
    .trim();
  return ` ${words}`;
}

/**
 * Finds the items that match what was typed so far. The closest kind of match
 * that finds anything wins, so "ice" finds ice cream and not rice, and
 * "burger" still finds hamburger.
 */
export function search<Item extends { text: string }>(
  items: Item[],
  query: string,
): Item[] {
  const phrase = searchable(query);
  const words = phrase.trim().split(" ");
  const matchers = [
    (text: string) => text.includes(phrase),
    (text: string) => words.every((word) => text.includes(` ${word}`)),
    (text: string) => words.every((word) => text.includes(word)),
  ];
  for (const matches of matchers) {
    const found = items.filter((item) => matches(item.text));
    if (found.length > 0) return found;
  }
  return [];
}
