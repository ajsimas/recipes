import assert from "node:assert/strict";
import { test } from "node:test";
import { scaleIngredient, scaleStep, splitAmount } from "../lib/amounts.ts";

test("splits an ingredient into its amount and the rest", () => {
  const lines: [string, string, string][] = [
    ["2 lb pork shoulder", "2 lb", "pork shoulder"],
    ["8 cloves garlic, peeled", "8 cloves", "garlic, peeled"],
    ["8 dried guajillo peppers", "8", "dried guajillo peppers"],
    ["5 garlic cloves", "5", "garlic cloves"],
    ["1 large cod filet", "1", "large cod filet"],
    ["3 Tbsp soy sauce", "3 Tbsp", "soy sauce"],
    ["600-800 g chicken thighs", "600-800 g", "chicken thighs"],
    ["1/3 cups rice vinegar", "1/3 cups", "rice vinegar"],
    ["1 1/2 cups flour", "1 1/2 cups", "flour"],
    ["1 bunch of cilantro", "1 bunch", "cilantro"],
    ["(1) 15 oz can black beans", "(1)", "15 oz can black beans"],
    ["salt", "", "salt"],
    ["Juice of 1 lime", "", "Juice of 1 lime"],
    ["up to 0.5 cups stock", "", "up to 0.5 cups stock"],
  ];
  for (const [line, amount, rest] of lines) {
    assert.deepEqual(splitAmount(line), [amount, rest]);
    assert.deepEqual(scaleIngredient(line, 1), [amount, rest]);
  }
});

test("scales ingredients", () => {
  const lines: [string, number, string][] = [
    ["2 lb pork shoulder", 2, "4 lb pork shoulder"],
    ["8 cloves garlic, peeled", 0.5, "4 cloves garlic, peeled"],
    ["1 clove garlic", 3, "3 cloves garlic"],
    ["0.5 cups sugar", 2, "1 cup sugar"],
    ["1 cup sugar", 0.5, "0.5 cups sugar"],
    ["1 pinch salt", 2, "2 pinches salt"],
    ["2 boxes pasta", 0.5, "1 box pasta"],
    ["0.25 yellow onion", 2, "0.5 yellow onion"],
    ["600-800 g chicken thighs", 0.5, "300-400 g chicken thighs"],
    ["1 1/2 cups flour", 2, "3 cups flour"],
    ["(1) 15 oz can beans, drained", 2, "(2) 15 oz cans beans, drained"],
    ["(2) 28 oz cans tomatoes", 0.5, "(1) 28 oz can tomatoes"],
    [
      "2 tbsp achiote paste, 1.75 oz/0.5 package",
      2,
      "4 tbsp achiote paste, 3.5 oz/1 package",
    ],
    ["2 tsp zest (zest of 2 limes)", 2, "4 tsp zest (zest of 4 limes)"],
    ["1 lb ground beef (80/20)", 2, "2 lb ground beef (80/20)"],
    [
      '2 lb pork, cut into ~0.25" slices',
      2,
      '4 lb pork, cut into ~0.25" slices',
    ],
    ["2 steaks, 8 oz each", 2, "4 steaks, 8 oz each"],
  ];
  for (const [line, scale, expected] of lines) {
    assert.equal(scaleIngredient(line, scale).join(" "), expected);
  }
});

test("treats 0.33 as a third", () => {
  const amounts = [0.5, 1, 2, 3, 4].map(
    (scale) => scaleIngredient("0.33 cups sour cream", scale)[0],
  );
  assert.deepEqual(amounts, [
    "0.17 cups",
    "0.33 cups",
    "0.67 cups",
    "1 cup",
    "1.33 cups",
  ]);
});

test("scales the amounts in a step and nothing else", () => {
  const steps: [string, string][] = [
    [
      "Blend with 0.5 cups <strong>pineapple juice</strong>.",
      "Blend with 1 cup <strong>pineapple juice</strong>.",
    ],
    [
      "Put <strong>250 g flour</strong> on a plate.",
      "Put <strong>500 g flour</strong> on a plate.",
    ],
    ["Broil at 500° F for ~20 minutes.", "Broil at 500° F for ~20 minutes."],
    ['Pour into a 13"x9" pan.', 'Pour into a 13"x9" pan.'],
    ["Simmer (on 3/10) for 15 minutes.", "Simmer (on 3/10) for 15 minutes."],
    ["Stir in 28 oz can of tomatoes.", "Stir in 28 oz can of tomatoes."],
    [
      "Top each breast with 2 tbsp sauce. Add 2 tbsp oil.",
      "Top each breast with 2 tbsp sauce. Add 4 tbsp oil.",
    ],
  ];
  for (const [step, doubled] of steps) {
    assert.equal(scaleStep(step, 1), step);
    assert.equal(scaleStep(step, 2), doubled);
  }
});
