"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { languageNames, locales, type Locale } from "@/i18n/locales";

/** The same page in every language the site has; the current one is marked. */
export function LanguageLinks({ lang, linkClass }: { lang: Locale; linkClass: string }) {
  const pathname = usePathname();
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {locales.map((l) => (
        <li key={l}>
          <Link
            className={l === lang ? `${linkClass} font-semibold` : linkClass}
            href={pathname.replace(new RegExp(`^/${lang}(?=/|$)`), `/${l}`)}
            hrefLang={l}
            lang={l}
            aria-current={l === lang ? "true" : undefined}
          >
            {languageNames[l]}
            {l === lang && <span aria-hidden="true">{"\u00a0✓"}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
