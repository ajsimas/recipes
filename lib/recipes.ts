// Reads the recipes folder. The name of a file is the address of its page:
// recipes/al-pastor.md is shown at /al-pastor.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { isWritten, parseRecipe, type Recipe } from "./parse.ts";

/** The order of the groups on the home page. Any other group comes after. */
const groupOrder = ["Mains", "Sides", "Sauces and dips", "Desserts", "Drinks"];

export function getRecipe(slug: string): Recipe {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(
      `recipes/${slug}.md: use only lowercase letters, numbers and hyphens in the file name, like al-pastor.md`,
    );
  }
  const file = path.join(process.cwd(), "recipes", `${slug}.md`);
  return parseRecipe(slug, readFileSync(file, "utf8"));
}

/** Every recipe, sorted by title. */
export function getRecipes(): Recipe[] {
  return readdirSync(path.join(process.cwd(), "recipes"))
    .filter((name) => name.endsWith(".md"))
    .map((name) => getRecipe(name.slice(0, -".md".length)))
    .sort((a, b) => a.title.localeCompare(b.title));
}

/** The recipes that have a page of their own. */
export function getWrittenRecipes(): Recipe[] {
  return getRecipes().filter(isWritten);
}

export function groupRecipes(recipes: Recipe[]): [string, Recipe[]][] {
  const position = (group: string) =>
    groupOrder.includes(group) ? groupOrder.indexOf(group) : groupOrder.length;
  return Object.entries(
    Object.groupBy(recipes, (recipe) => recipe.group) as Record<
      string,
      Recipe[]
    >,
  ).sort(([a], [b]) => position(a) - position(b) || a.localeCompare(b));
}

/** The tags in use, the most used first. */
export function getTags(recipes: Recipe[]): string[] {
  const counts = new Map<string, number>();
  for (const tag of recipes.flatMap((recipe) => recipe.tags)) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
    .map(([tag]) => tag);
}
