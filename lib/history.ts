// Past versions of a recipe, read from the Git history of its file.

import { execFileSync } from "node:child_process";
import { isWritten, parseRecipe, type Recipe } from "./parse.ts";

export type Version = {
  /** Its part of the address: the date, or 2027-02-14-2 for a second change. */
  id: string;
  date: string;
  /** What changed, from the commit message. */
  note: string;
  recipe: Recipe;
};

const known = new Map<string, Version[]>();

/** The versions of a recipe, newest first. The newest is the current one. */
export function getVersions(slug: string): Version[] {
  const versions = known.get(slug) ?? readVersions(slug);
  // A build asks for the same versions for several pages, so remember them.
  // `next dev` reads them every time, so that a new commit shows up.
  if (process.env.NODE_ENV === "production") known.set(slug, versions);
  return versions;
}

function readVersions(slug: string): Version[] {
  const file = `recipes/${slug}.md`;
  const commits = git(
    "log",
    "--reverse",
    "--diff-filter=AM", // added or modified, not deleted
    "--format=%H %as %s",
    "--",
    file,
  );

  const versions: Version[] = [];
  for (const commit of commits.split("\n").filter(Boolean)) {
    const [, hash, date, note] = /^(\S+) (\S+) (.*)$/.exec(commit)!;
    const recipe = readVersion(slug, git("show", `${hash}:${file}`));
    const previous = versions.at(-1);
    // New tags or formatting do not make a new version. New wording does.
    if (!recipe || wording(recipe) === (previous && wording(previous.recipe))) {
      continue;
    }
    const sameDay = versions.filter((version) => version.date === date).length;
    versions.push({
      id: sameDay ? `${date}-${sameDay + 1}` : date,
      date,
      note: previous ? note : "First version on this site",
      recipe,
    });
  }
  return versions.reverse();
}

/** Skips a version that was only a name, or that had a mistake in its file. */
function readVersion(slug: string, source: string): Recipe | undefined {
  try {
    const recipe = parseRecipe(slug, source);
    return isWritten(recipe) ? recipe : undefined;
  } catch {
    return undefined;
  }
}

function wording({ title, body }: Recipe): string {
  return `${title} ${body}`.replace(/[*_]/g, "").replace(/\s+/g, " ").trim();
}

function git(...args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8" });
}
