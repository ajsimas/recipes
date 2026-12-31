import type { Metadata } from "next";
import Link from "next/link";
import { getVersions } from "@/lib/history";
import { getRecipe, getWrittenRecipes } from "@/lib/recipes";
import { siteName } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getWrittenRecipes().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = `Past versions of ${getRecipe((await params).slug).title}`;
  return { title, openGraph: { title, siteName }, robots: { index: false } };
}

export default async function VersionsPage({ params }: Props) {
  const { slug } = await params;
  return (
    <main className="versions">
      <nav>
        <Link href={`/${slug}`}>../{slug}</Link>
      </nav>
      <h1>Past versions</h1>
      <ol role="list">
        {getVersions(slug).map(({ id, date, note }, index) => (
          <li key={id}>
            <Link href={index === 0 ? `/${slug}` : `/${slug}/versions/${id}`}>
              <span className="date">
                {date}
                {index === 0 && " (current)"}
              </span>
              <span>{note}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
