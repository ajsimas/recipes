import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { getVersions } from "../lib/history.ts";

const start = process.cwd();
const folder = mkdtempSync(path.join(tmpdir(), "recipes-"));

function commit(date: string, note: string, source: string) {
  writeFileSync("recipes/tacos.md", source);
  const env = {
    ...process.env,
    GIT_AUTHOR_DATE: `${date}T20:00:00-07:00`,
    GIT_COMMITTER_DATE: `${date}T20:00:00-07:00`,
  };
  execFileSync("git", ["add", "."]);
  execFileSync("git", ["commit", "-qm", note], { env });
}

const tacos = (body: string, tags = "") =>
  `---\ntitle: Tacos\ngroup: Mains\n${tags}---\n\n## Ingredients\n\n${body}\n`;

before(() => {
  process.chdir(folder);
  mkdirSync("recipes");
  execFileSync("git", ["init", "-q"]);
  execFileSync("git", ["config", "user.name", "Test"]);
  execFileSync("git", ["config", "user.email", "test@example.com"]);
});

after(() => {
  process.chdir(start);
  rmSync(folder, { recursive: true });
});

test("lists the versions whose wording changed", () => {
  commit("2027-01-01", "add tacos to the list", tacos(""));
  assert.deepEqual(getVersions("tacos"), []);

  commit("2027-01-02", "write up tacos", tacos("- 1 lb beef"));
  commit("2027-01-03", "tag tacos", tacos("- 1 lb beef", "tags: [mexican]\n"));
  commit("2027-01-04", "make beef bold", tacos("- 1 lb **beef**"));
  commit("2027-01-05", "break the file", "title: Tacos");
  commit("2027-01-06", "fix the file", tacos("- 1 lb beef"));
  commit("2027-01-07", "add salsa", tacos("- 1 lb beef\n- salsa"));
  commit("2027-01-07", 'more beef, "a lot"', tacos("- 2 lb beef\n- salsa"));

  const versions = getVersions("tacos");
  assert.deepEqual(
    versions.map(({ id, date, note }) => [id, date, note]),
    [
      ["2027-01-07-2", "2027-01-07", 'more beef, "a lot"'],
      ["2027-01-07", "2027-01-07", "add salsa"],
      ["2027-01-02", "2027-01-02", "First version on this site"],
    ],
  );
  assert.deepEqual(versions[1].recipe.ingredients?.blocks, [
    { type: "list", start: 1, items: ["1 lb beef", "salsa"] },
  ]);
});

test("has no versions for a recipe that was never committed", () => {
  assert.deepEqual(getVersions("burritos"), []);
});
