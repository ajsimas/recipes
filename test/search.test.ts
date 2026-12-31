import assert from "node:assert/strict";
import { test } from "node:test";
import { search, searchable } from "../lib/search.ts";

const items = [
  "Dole Whip: vanilla ice cream, lemon juice",
  "Hamburger Casserole: long grain white rice, sour cream",
  "Sweet and Sour Sauce: rice vinegar",
  "Taco Sauce: Jalapeños, sour cream. #one-pot",
].map((text) => ({ text: searchable(text) }));

const find = (query: string) =>
  search(items, query).map((item) => items.indexOf(item));

test("finds recipes as you type", () => {
  assert.deepEqual(find(""), [0, 1, 2, 3]);
  assert.deepEqual(find("sou"), [1, 2, 3]);
  assert.deepEqual(find("SOUR CREAM"), [1, 3]);
  assert.deepEqual(find("one pot"), [3]);
  assert.deepEqual(find("jalapeno"), [3]);
  assert.deepEqual(find("jalapeño"), [3]);
  assert.deepEqual(find("tofu"), []);
});

test("prefers the closest kind of match", () => {
  assert.deepEqual(find("ice"), [0], "not rice or juice");
  assert.deepEqual(find("burger"), [1], "still finds hamburger");
  assert.deepEqual(find("cream rice"), [1], "words in any order");
});
