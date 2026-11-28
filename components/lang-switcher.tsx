"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { LOCALES, type Locale } from "@/lib/i18n";

function swapLocale(pathname: string, locale: Locale): string {
  const segments = pathname.split("/");
  if (segments[1] === "en" || segments[1] === "fr" || segments[1] === "uk") segments[1] = locale;
  else segments.splice(1, 0, locale);
  return segments.join("/") || `/${locale}`;
}

const LABELS: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  uk: "Українська",
};

export default function LangSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const choose = (next: Locale) => {
    setOpen(false);
    if (next !== locale) router.push(swapLocale(pathname, next));
  };

  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Language"
        aria-expanded={open}
        className="nav__link"
        style={{ background: "none", border: 0, cursor: "pointer" }}
      >
        {locale.toUpperCase()}
        <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
          <path
            d="M3 4.5l3 3 3-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div className="nav__locale-menu" role="menu">
          {LOCALES.map((l) => (
            <button
              key={l}
              type="button"
              role="menuitem"
              aria-current={l === locale ? "true" : undefined}
              onClick={() => choose(l)}
              className="nav__locale-option"
            >
              <span>{LABELS[l]}</span>
              <span className="muted">{l.toUpperCase()}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
