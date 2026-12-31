"use client";

import { useEffect } from "react";

/** Sends a link to the old site, such as /AlPastor/, on to /al-pastor. */
export function OldAddress({ slugs }: { slugs: string[] }) {
  useEffect(() => {
    const letters = (address: string) =>
      address.toLowerCase().replace(/[^a-z0-9]/g, "");
    const { pathname } = window.location;
    const slug = slugs.find((slug) => letters(slug) === letters(pathname));
    if (slug && pathname !== `/${slug}`) window.location.replace(`/${slug}`);
  }, [slugs]);

  return null;
}
