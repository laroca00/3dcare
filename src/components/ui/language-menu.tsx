"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { languageNames, locales, type Locale } from "@/i18n/locales";

/**
 * A "Language" button that opens the list of languages; choosing one goes to
 * the same page in that language. Closes on Escape or a click outside.
 */
export function LanguageMenu({
  lang,
  label,
  buttonClass,
  listClass,
  linkClass,
}: {
  lang: Locale;
  label: string;
  buttonClass?: string;
  listClass?: string;
  linkClass?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const listId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={root} className="lang-menu">
      <button
        ref={button}
        type="button"
        className={buttonClass}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        {label} <span aria-hidden="true">▾</span>
      </button>
      <ul id={listId} className={listClass} hidden={!open}>
        {locales.map((l) => (
          <li key={l}>
            <Link
              className={linkClass}
              href={pathname.replace(new RegExp(`^/${lang}(?=/|$)`), `/${l}`)}
              hrefLang={l}
              lang={l}
              aria-current={l === lang ? "true" : undefined}
              onClick={() => setOpen(false)}
            >
              {languageNames[l]}
              {l === lang && <span aria-hidden="true">{"\u00a0✓"}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
