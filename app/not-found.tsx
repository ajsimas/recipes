import type { Metadata } from "next";
import Link from "next/link";
import { OldAddress } from "@/components/old-address";
import { getWrittenRecipes } from "@/lib/recipes";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="versions">
      <nav>
        <Link href="/">../recipes</Link>
      </nav>
      <h1>Not found</h1>
      <p>
        There is no recipe at this address. <Link href="/">See them all</Link>
      </p>
      <OldAddress slugs={getWrittenRecipes().map(({ slug }) => slug)} />
    </main>
  );
}
