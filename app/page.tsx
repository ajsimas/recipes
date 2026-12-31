import { RecipeList, type Group } from "@/components/recipe-list";
import { isWritten, type Recipe } from "@/lib/parse";
import { getRecipes, getTags, groupRecipes } from "@/lib/recipes";
import { searchable } from "@/lib/search";

export default function HomePage() {
  const { true: written = [], false: unwritten = [] } = Object.groupBy(
    getRecipes(),
    (recipe) => `${isWritten(recipe)}`,
  );
  const groups = [...groupRecipes(written), ["To write", unwritten] as const];
  return (
    <RecipeList
      groups={groups.map(([name, recipes]): Group => ({
        name,
        recipes: recipes.map(listing),
      }))}
      tags={getTags(written)}
    />
  );
}

/** What the home page needs to know about a recipe. */
function listing(recipe: Recipe) {
  const { slug, title, draft, tags, body } = recipe;
  const written = isWritten(recipe);
  const text = searchable([title, ...tags, body].join(" "));
  return { slug, title, draft, written, tags, text };
}
