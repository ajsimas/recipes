// Runs before every build. The past versions on the site come from the Git
// history, and Vercel only downloads the last few commits, so this gets the
// rest. It stops the build if it can't, so that versions never go missing.

import { execFileSync } from "node:child_process";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", stdio: "pipe" }).trim();

const isShallow = () => git("rev-parse", "--is-shallow-repository") === "true";

try {
  if (isShallow()) {
    const {
      VERCEL_GIT_REPO_OWNER: owner,
      VERCEL_GIT_REPO_SLUG: repo,
      VERCEL_GIT_COMMIT_SHA: commit = "HEAD",
    } = process.env;
    // Vercel's copy has no remote, so name the repository. It is public.
    const source = owner ? `https://github.com/${owner}/${repo}.git` : "origin";
    git("fetch", "--unshallow", "--no-tags", source, commit);
  }
  if (isShallow()) throw new Error("the history is still incomplete");
} catch (error) {
  console.error(
    `Can't read the full Git history, which the past versions need.\n${error.stderr || error.message}`,
  );
  process.exit(1);
}
