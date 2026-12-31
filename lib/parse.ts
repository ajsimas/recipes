// Turns a recipe's Markdown file into the parts that the pages show.

import { marked, Parser, type Token, type Tokens } from "marked";
import { parse as parseYaml } from "yaml";

export type Block =
  | { type: "html"; html: string }
  | { type: "list"; start: number; items: string[] };

export type Section = { title: string; blocks: Block[] };

export type Recipe = {
  slug: string;
  title: string;
  group: string;
  tags: string[];
  draft: boolean;
  /** The scales to offer. Just [1] when the recipe does not turn scaling on. */
  scales: number[];
  /** Anything written above the first heading. */
  intro: Block[];
  ingredients?: Section;
  /** Steps, Notes and any other sections, in the order they were written. */
  sections: Section[];
  /** The recipe's Markdown, without the settings at the top of the file. */
  body: string;
};

export function parseRecipe(slug: string, source: string): Recipe {
  const fail = (problem: string): never => {
    throw new Error(`recipes/${slug}.md: ${problem}`);
  };

  const file = /^---\n(.*?)\n---(?:\n(.*))?$/s.exec(
    source.replace(/\r\n?/g, "\n"),
  );
  if (!file) return fail('the file must start with "---", a title and a group');
  const [, settings, body = ""] = file;

  let front: Record<string, unknown>;
  try {
    front = Object(parseYaml(settings));
  } catch (error) {
    return fail(`the settings at the top can't be read. ${error}`);
  }
  if (!front.title) fail('add a line like "title: Al Pastor" at the top');
  if (!front.group) fail('add a line like "group: Mains" at the top');

  const [intro, ...sections] = readSections(body);
  const ingredients = sections.find((section) => isIngredients(section.title));

  return {
    slug,
    title: String(front.title),
    group: String(front.group),
    tags: readTags(front.tags),
    draft: front.draft === true,
    scales:
      readScales(front.scale) ??
      fail('write scale as "true", "[1, 2, 4]" or "{ max: 6, step: 0.5 }"'),
    intro: intro.blocks,
    ingredients: ingredients?.blocks.length ? ingredients : undefined,
    sections: sections.filter(
      (section) => section !== ingredients && section.blocks.length > 0,
    ),
    body,
  };
}

/** A recipe with neither ingredients nor steps is just a name to write up. */
export function isWritten(recipe: Recipe): boolean {
  return Boolean(
    recipe.ingredients ||
    recipe.sections.some((section) => isSteps(section.title)),
  );
}

export const isIngredients = (title: string) => /^ingredients\b/i.test(title);
export const isSteps = (title: string) =>
  /^(?:steps|directions|instructions)\b/i.test(title);

function readSections(body: string): Section[] {
  const sections: Section[] = [{ title: "", blocks: [] }];
  for (const token of marked.lexer(body)) {
    const section = sections[sections.length - 1];
    if (token.type === "space") continue;
    if (token.type === "heading" && token.depth <= 2) {
      sections.push({ title: token.text, blocks: [] });
    } else if (
      token.type === "list" &&
      (isIngredients(section.title) || isSteps(section.title))
    ) {
      const list = token as Tokens.List;
      section.blocks.push({
        type: "list",
        start: Number(list.start) || 1,
        items: list.items.map(readItem),
      });
    } else {
      section.blocks.push({ type: "html", html: marked.parser([token]) });
    }
  }
  return sections;
}

function readItem(item: Tokens.ListItem): string {
  const [first, ...rest] = item.tokens as (Token & { tokens?: Token[] })[];
  if (!first) return "";
  // Put a line that was wrapped in the file back together, so that an amount
  // like "0.5 cups" is never split over two lines.
  const line = Parser.parseInline(first.tokens ?? [first]).replace(/\s+/g, " ");
  return line + marked.parser(rest);
}

/** Reads a YAML list, "mexican, plan ahead" or "mexican one-pot". */
function readTags(value: unknown): string[] {
  const text = String(value ?? "");
  const tags = Array.isArray(value)
    ? value.map(String)
    : text.split(text.includes(",") ? "," : " ");
  const tidy = tags.map((tag) =>
    tag.trim().replace(/^#/, "").toLowerCase().replace(/\s+/g, "-"),
  );
  return [...new Set(tidy.filter(Boolean))];
}

/** Returns undefined for a setting that makes no sense. */
function readScales(value: unknown): number[] | undefined {
  if (value === undefined || value === null || value === false) return [1];

  let scales: number[];
  if (Array.isArray(value)) {
    scales = value.map(Number);
  } else {
    const options = value === true ? {} : value;
    if (typeof options !== "object") return undefined;
    const { min = 0.5, max = 4, step } = options as Record<string, number>;
    if (!(min > 0 && min <= 1 && max >= 1 && max <= 100)) return undefined;
    if (step !== undefined && !(step >= 0.05)) return undefined;
    // Without a step: the half, if it is allowed, and then whole numbers.
    scales = step ? [min, max] : [min, Math.max(min, 0.5), max];
    for (let n = 1; n <= max; n += step ?? 1) scales.push(n);
    for (let n = 1; step && n >= min; n -= step) scales.push(n);
  }

  if (!scales.every((scale) => scale > 0 && scale <= 100)) return undefined;
  const rounded = [1, ...scales].map((scale) => Math.round(scale * 100) / 100);
  return [...new Set(rounded)].sort((a, b) => a - b);
}
