"use client";

import { t, type Locale } from "@/lib/i18n";

export default function NewbieBadge({ locale }: { locale: Locale }) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const el = document.getElementById("guest-guide");
    if (el) {
      el.scrollIntoView({ block: "start" });
      history.pushState(null, "", "#guest-guide");
    } else {
      window.location.hash = "#guest-guide";
    }
  };

  return (
    <a href="#guest-guide" onClick={handleClick} className="spa-alert" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--s-4)", flexWrap: "wrap" }}>
      <span style={{ fontWeight: 500 }}>{t(locale, "guide.newbieBadge").replace("🎓 ", "")}</span>
      <span className="link">{t(locale, "guide.seeGuide")}</span>
    </a>
  );
}
