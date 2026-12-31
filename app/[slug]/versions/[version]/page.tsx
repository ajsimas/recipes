import type { Metadata } from "next";
import Link from "next/link";
import { RecipeView } from "@/components/recipe-view";
import { getVersions } from "@/lib/history";
import { getWrittenRecipes } from "@/lib/recipes";
import { siteName } from "@/lib/site";

type Props = { params: Promise<{ slug: string; version: string }> };

export const dynamicParams = false;

// The current version has a page here too, so that its address keeps working
// once there is a newer one.
export function generateStaticParams() {
  return getWrittenRecipes().flatMap(({ slug }) =>
    getVersions(slug).map(({ id }) => ({ slug, version: id })),
  );
}

async function getVersion({ params }: Props) {
  const { slug, version } = await params;
  return getVersions(slug).find(({ id }) => id === version)!;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { recipe, date } = await getVersion(props);
  const title = `${recipe.title} (${date})`;
  return { title, openGraph: { title, siteName }, robots: { index: false } };
}

export default async function VersionPage(props: Props) {
  const { recipe, date } = await getVersion(props);
  return (
    <main className="recipe">
      <nav>
        <Link href={`/${recipe.slug}/versions`}>../versions</Link>
      </nav>
      <p className="older">
        This is the recipe from {date}.{" "}
        <Link href={`/${recipe.slug}`}>See the current one</Link>
      </p>
      <RecipeView recipe={recipe} />
    </main>
  );
}
