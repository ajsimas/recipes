import assert from "node:assert/strict";
import { test } from "node:test";
import { isWritten, parseRecipe } from "../lib/parse.ts";

const recipe = (settings: string, body = "") =>
  parseRecipe(
    "test",
    `---\ntitle: Test\ngroup: Mains\n${settings}\n---\n${body}`,
  );

test("reads a recipe", () => {
  const { ingredients, sections, ...rest } = parseRecipe(
    "al-pastor",
    [
      "---",
      "title: Al Pastor",
      "group: Mains",
      "tags: [mexican, pork]",
      "---",
      "",
      "## Ingredients",
      "",
      "- 2 lb pork",
      "- salt",
      "",
      "## Steps",
      "",
      "### Marinade",
      "",
      "1. Blend **garlic** and 0.5",
      "   cups **juice**.",
      "2. Marinate.",
      "",
      "## Notes",
      "",
      "- Serve warm.",
    ].join("\r\n"),
  );
  assert.equal(rest.title, "Al Pastor");
  assert.equal(rest.group, "Mains");
  assert.equal(rest.draft, false);
  assert.deepEqual(rest.tags, ["mexican", "pork"]);
  assert.deepEqual(rest.scales, [1]);
  assert.deepEqual(ingredients, {
    title: "Ingredients",
    blocks: [{ type: "list", start: 1, items: ["2 lb pork", "salt"] }],
  });
  assert.deepEqual(sections, [
    {
      title: "Steps",
      blocks: [
        { type: "html", html: "<h3>Marinade</h3>\n" },
        {
          type: "list",
          start: 1,
          items: [
            "Blend <strong>garlic</strong> and 0.5 cups <strong>juice</strong>.",
            "Marinate.",
          ],
        },
      ],
    },
    {
      title: "Notes",
      blocks: [{ type: "html", html: "<ul>\n<li>Serve warm.</li>\n</ul>\n" }],
    },
  ]);
});

test("reads any tag, in any of the ways to write them", () => {
  const tags = {
    "tags: [Mexican, one-pot]": ["mexican", "one-pot"],
    "tags:\n  - mexican\n  - never used before": [
      "mexican",
      "never-used-before",
    ],
    "tags: mexican, plan ahead": ["mexican", "plan-ahead"],
    "tags: mexican one-pot mexican": ["mexican", "one-pot"],
    "tags:": [],
    "": [],
  };
  for (const [setting, expected] of Object.entries(tags)) {
    assert.deepEqual(recipe(setting).tags, expected, setting);
  }
});

test("offers scales only when a recipe turns them on", () => {
  const scales = {
    "": [1],
    "scale: false": [1],
    "scale: true": [0.5, 1, 2, 3, 4],
    "scale: [2, 6]": [1, 2, 6],
    "scale: { max: 2 }": [0.5, 1, 2],
    "scale: { min: 1, max: 6 }": [1, 2, 3, 4, 5, 6],
    "scale: { step: 0.5, max: 2.5 }": [0.5, 1, 1.5, 2, 2.5],
    "scale: { min: 0.25, step: 0.25, max: 1.5 }": [
      0.25, 0.5, 0.75, 1, 1.25, 1.5,
    ],
  };
  for (const [setting, expected] of Object.entries(scales)) {
    assert.deepEqual(recipe(setting).scales, expected, setting);
  }
  for (const bad of [
    "yes please",
    "0",
    "[0, 1]",
    "{ step: 0 }",
    "{ max: lots }",
  ]) {
    assert.throws(
      () => recipe(`scale: ${bad}`),
      /recipes\/test\.md: write scale/,
    );
  }
});

test("explains what is wrong with a file", () => {
  assert.throws(
    () => parseRecipe("test", "## Ingredients"),
    /recipes\/test\.md: the file must start with/,
  );
  assert.throws(
    () => parseRecipe("test", "---\ngroup: Mains\n---\n"),
    /recipes\/test\.md: add a line like "title/,
  );
  assert.throws(
    () => parseRecipe("test", "---\ntitle: Test\n---\n"),
    /recipes\/test\.md: add a line like "group/,
  );
  assert.throws(
    () => parseRecipe("test", "---\ntitle: a: b\ngroup: Mains\n---\n"),
    /recipes\/test\.md: the settings at the top can't be read/,
  );
});

test("tells a written recipe from one that is only a name", () => {
  assert.equal(isWritten(recipe("", "## Ingredients\n\n## Steps\n")), false);
  assert.equal(isWritten(recipe("", "https://example.com\n")), false);
  assert.equal(
    isWritten(recipe("", "## Ingredients\n\n- corn\n\n## Steps\n")),
    true,
  );
  assert.equal(isWritten(recipe("", "## Steps\n\n1. Cook.\n")), true);
});
