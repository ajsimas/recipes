"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { siteName } from "@/lib/site";
import { search } from "@/lib/search";

type Listing = {
  slug: string;
  title: string;
  draft: boolean;
  /** False for a recipe that is only a name so far, which has no page. */
  written: boolean;
  tags: string[];
  /** Everything that search looks in. */
  text: string;
};

export type Group = { name: string; recipes: Listing[] };

export function RecipeList({
  groups,
  tags,
}: {
  groups: Group[];
  tags: string[];
}) {
  const [{ query, tag }, setFilter] = useFilter();
  const all = groups.flatMap((group) => group.recipes);
  const tagged = tag ? all.filter((recipe) => recipe.tags.includes(tag)) : all;
  const found = new Set(search(tagged, query));

  return (
    <main className="home">
      <h1>{siteName}</h1>
      <div className="search" role="search">
        <label htmlFor="search">search:</label>
        <input
          id="search"
          type="search"
          placeholder="name or ingredient"
          autoComplete="off"
          autoCapitalize="none"
          value={query}
          onChange={(event) => setFilter({ query: event.target.value, tag })}
          // Puts the phone's keyboard away, so that the results are in view.
          onKeyDown={(event) =>
            event.key === "Enter" && event.currentTarget.blur()
          }
        />
      </div>
      {tags.length > 0 && (
        <div className="tags" role="group" aria-label="Tags">
          {tags.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === tag}
              ref={name === tag ? showTag : undefined}
              onClick={() =>
                setFilter({ query, tag: name === tag ? "" : name })
              }
            >
              #{name}
            </button>
          ))}
        </div>
      )}
      <p className="none" role="status">
        {found.size === 0 && "No recipes match."}
      </p>
      <div className="groups">
        {groups
          .map(({ name, recipes }) => ({
            name,
            recipes: recipes.filter((recipe) => found.has(recipe)),
          }))
          .filter(({ recipes }) => recipes.length > 0)
          .map(({ name, recipes }) => (
            <section key={name}>
              <h2>{name}</h2>
              <ul role="list">
                {recipes.map(({ slug, title, draft, written }) => (
                  <li key={slug}>
                    {written ? (
                      <Link href={`/${slug}`}>
                        <span>
                          {title}
                          {draft && (
                            <span className="draft">&nbsp;(draft)</span>
                          )}
                        </span>
                      </Link>
                    ) : (
                      <span className="unwritten">{title}</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </main>
  );
}

/** Moves the line of tags, if it has to, so that the chosen one is in view. */
function showTag(button: HTMLButtonElement | null) {
  const line = button?.parentElement;
  if (!line) return;
  const tag = button.getBoundingClientRect();
  const view = line.getBoundingClientRect();
  if (tag.left < view.left || tag.right > view.right) {
    line.scrollLeft += tag.left - view.left - 24;
  }
}

type Filter = { query: string; tag: string };

/**
 * Keeps the search and the tag in the address, so that they are still there
 * when you come back from a recipe, and so that a filtered list can be linked.
 */
function useFilter(): [Filter, (filter: Filter) => void] {
  const address = useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => "",
  );
  const [changed, setChanged] = useState<Filter>();
  const start = new URLSearchParams(address);
  const filter = changed ?? {
    query: start.get("q") ?? "",
    tag: start.get("tag") ?? "",
  };

  function setFilter(next: Filter) {
    setChanged(next);
    const params = new URLSearchParams();
    if (next.query) params.set("q", next.query);
    if (next.tag) params.set("tag", next.tag);
    const search = params.toString();
    window.history.replaceState(null, "", search ? `/?${search}` : "/");
  }

  return [filter, setFilter];
}
