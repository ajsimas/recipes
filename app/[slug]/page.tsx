import type { Metadata } from "next";
import Link from "next/link";
import { RecipeView } from "@/components/recipe-view";
import { getVersions } from "@/lib/history";
import { getRecipe, getWrittenRecipes } from "@/lib/recipes";
import { siteName } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getWrittenRecipes().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title } = getRecipe((await params).slug);
  return { title, openGraph: { title, siteName } };
}

export default async function RecipePage({ params }: Props) {
  const { slug } = await params;
  const recipe = getRecipe(slug);
  const [current] = getVersions(slug);
  return (
    <main className="recipe">
      <nav>
        <Link href="/">../recipes</Link>
      </nav>
      <RecipeView recipe={recipe} />
      <footer>
        <span className="labels">
          {recipe.tags.map((tag) => (
            <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
              #{tag}
            </Link>
          ))}
        </span>
        {current && (
          <Link href={`/${slug}/versions`}>changed {current.date}</Link>
        )}
      </footer>
    </main>
  );
}
