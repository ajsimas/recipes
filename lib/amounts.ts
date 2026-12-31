// Finds the amounts in a line of a recipe, such as "2 tbsp", "600-800 g" or
// "(1) 15 oz can", and scales them. Works on text and on simple HTML.

const single = String.raw`(?:(?:\d+ )?\d+/\d+|\d+(?:\.\d+)?)`;
const number = `${single}(?:-${single})?`;
const measure = "tsp|tbsp|fl oz|oz|lbs?|kg|g|ml|l";
const portion =
  "(?:cup|clove|stick|pint|quart|slice|bunch|pinch|head|stalk|sprig)(?:e?s)?";
const container =
  "(?:can|jar|box|pack|package|packet|tube|roll|bag|bottle|tub)(?:e?s)?";

/** Units that get an "s" when there is more than one. */
const countable = new RegExp(`^(?:${portion}|${container})$`, "i");

const leadingAmount = new RegExp(
  String.raw`^(\(\d+\)|${number}(?: (?:${measure}|${portion}|${container})\b)?) (?:of )?`,
  "i",
);

/** The "15 oz can" that follows the "(1)" in an ingredient. */
const leadingContainer = new RegExp(
  String.raw`^((?:${number} (?:${measure}) )?)(${container})\b`,
  "i",
);

/** Splits "2 cups flour" into its amount and the rest. */
export function splitAmount(line: string): [amount: string, rest: string] {
  const match = leadingAmount.exec(line);
  return match ? [match[1], line.slice(match[0].length)] : ["", line];
}

/** Scales a whole ingredient line and splits it like splitAmount does. */
export function scaleIngredient(
  line: string,
  scale: number,
): [amount: string, rest: string] {
  const [amount, rest] = splitAmount(line);
  if (scale === 1) return [amount, rest];

  const scaled = multiply(amount, scale);
  const count = Number(/^\((.+)\)$/.exec(scaled)?.[1]);
  const agreed = count
    ? rest.replace(
        leadingContainer,
        (_, size: string, word: string) => size + agree(word, count),
      )
    : rest;
  // Past the leading amount, any number in front of a word is an amount too:
  // "zest of 2 limes".
  return [scaled, scaleAmounts(agreed, scale, `(?:${number})(?= [a-z])`)];
}

/** Scales the measured amounts in a step: "0.5 cups", but not "15 minutes". */
export function scaleStep(line: string, scale: number): string {
  return scale === 1 ? line : scaleAmounts(line, scale);
}

function scaleAmounts(line: string, scale: number, also?: string): string {
  const amounts = new RegExp(
    // The size of a can or package stays the same: "28 oz can".
    String.raw`(\b${number} (?:${measure}) ${container}\b)` +
      String.raw`|\b${number} (?:${measure}|${portion}|${container})\b` +
      (also ? String.raw`|\b${also}` : ""),
    "gi",
  );
  return line
    .split(/(?<=[.;!?] )/)
    .map((sentence) =>
      // "Top each breast with 2 tbsp sauce" is the same for any number of them.
      /\b(?:each|per)\b/i.test(sentence)
        ? sentence
        : sentence.replace(amounts, (amount, size?: string) =>
            size ? amount : multiply(amount, scale),
          ),
    )
    .join("");
}

function multiply(amount: string, scale: number): string {
  let last = 0;
  return amount
    .replace(new RegExp(single, "g"), (digits) => {
      last = Math.round(value(digits) * scale * 100) / 100;
      return String(last);
    })
    .replace(/[a-z]+$/i, (unit) => agree(unit, last));
}

/** The value of "2", "0.5", "1/2" or "1 1/2". */
function value(digits: string): number {
  const total = digits
    .split(" ")
    .map((part) => part.split("/").map(Number))
    .reduce((sum, [top, bottom = 1]) => sum + top / bottom, 0);
  // Read 0.33 and 0.67 as thirds, so that three times 0.33 cups is 1 cup.
  const third = Math.round(total * 3) / 3;
  return Math.abs(total - third) < 0.005 ? third : total;
}

/** "1 cup", but "2 cups" and "0.5 cups". */
function agree(unit: string, count: number): string {
  if (!countable.test(unit)) return unit;
  const one = unit.replace(/(?<=x|ch)es$|s$/i, "");
  if (count === 1) return one;
  return one + (/(?:x|ch)$/i.test(one) ? "es" : "s");
}
