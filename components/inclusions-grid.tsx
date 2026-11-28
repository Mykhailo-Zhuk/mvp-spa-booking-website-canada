"use client";

import { useState } from "react";
import { t, type Locale } from "@/lib/i18n";

export interface Inclusion {
  id: string;
  icon: string;
  name: string;
  tooltip: string;
}

export default function InclusionsGrid({ items, locale }: { items: Inclusion[]; locale: Locale }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const selected = items.find((i) => i.id === openId) ?? null;

  return (
    <div className="spa-stack-sm">
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "var(--s-4)", flexWrap: "wrap" }}>
        <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "pkg.whatIncluded")}</h2>
        <span className="t-small muted">{t(locale, "pkg.tapForDetails")}</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "var(--s-3)" }}>
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={() => setOpenId(openId === it.id ? null : it.id)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "var(--s-2)",
              minHeight: "92px",
              padding: "var(--s-4)",
              border: openId === it.id ? "1px solid var(--action)" : "1px solid var(--line-strong)",
              background: openId === it.id ? "var(--surface)" : "var(--bg)",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <span style={{ fontWeight: 500, fontSize: "var(--t-body)", color: "var(--ink)" }}>{it.name}</span>
            <span className="t-label muted">{t(locale, "common.included")}</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="spa-modal-backdrop" onClick={() => setOpenId(null)}>
          <div className="spa-modal spa-stack-sm" onClick={(e) => e.stopPropagation()}>
            <p className="t-label muted">{t(locale, "common.included")}</p>
            <h3 style={{ fontSize: "var(--t-h3)" }}>{selected.name}</h3>
            <p>{selected.tooltip}</p>
            <div>
              <button type="button" onClick={() => setOpenId(null)} className="spa-btn spa-btn--full">
                {t(locale, "common.close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
