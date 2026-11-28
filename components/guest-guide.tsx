"use client";

import { useEffect, useState } from "react";
import { t, type Locale } from "@/lib/i18n";

export interface GuideStep {
  id: string;
  stepNumber: number;
  icon: string;
  title: string;
  description: string;
  estimatedDurationMin: number | null;
}

export default function GuestGuide({ serviceId, locale }: { serviceId: string; locale: Locale }) {
  const [steps, setSteps] = useState<GuideStep[]>([]);
  const [detail, setDetail] = useState<GuideStep | null>(null);

  useEffect(() => {
    fetch(`/api/guest-guide/${serviceId}?locale=${locale}`)
      .then((r) => r.json())
      .then((d) => {
        const loadedSteps = d.steps ?? [];
        setSteps(loadedSteps);
        if (loadedSteps.length > 0 && typeof window !== "undefined" && window.location.hash === "#guest-guide") {
          setTimeout(() => {
            document.getElementById("guest-guide")?.scrollIntoView({ block: "start" });
          }, 60);
        }
      })
      .catch(() => {});
  }, [serviceId, locale]);

  if (steps.length === 0) return null;

  return (
    <div className="spa-stack-sm">
      <div>
        <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "guide.title")}</h2>
        <p className="t-small muted">{t(locale, "guide.subtitle")}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "var(--s-3)" }}>
        {steps.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setDetail(s)}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "var(--s-2)",
              padding: "var(--s-5)",
              border: "1px solid var(--line-strong)",
              background: "var(--surface)",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <span className="t-label muted">
              {t(locale, "guide.step")} {s.stepNumber}
              {s.estimatedDurationMin ? ` · ~${s.estimatedDurationMin} ${t(locale, "common.min")}` : ""}
            </span>
            <span style={{ fontWeight: 500, fontSize: "var(--t-card)", color: "var(--ink)" }}>{s.title}</span>
            <span className="t-small muted" style={{ lineHeight: 1.5 }}>
              {s.description}
            </span>
          </button>
        ))}
      </div>

      {detail && (
        <div className="spa-modal-backdrop" onClick={() => setDetail(null)}>
          <div className="spa-modal spa-stack-sm" onClick={(e) => e.stopPropagation()}>
            <p className="t-label muted">
              {t(locale, "guide.step")} {detail.stepNumber}
              {detail.estimatedDurationMin ? ` · ~${detail.estimatedDurationMin} ${t(locale, "common.min")}` : ""}
            </p>
            <h3 style={{ fontSize: "var(--t-h3)" }}>{detail.title}</h3>
            <p>{detail.description}</p>
            <button type="button" onClick={() => setDetail(null)} className="spa-btn spa-btn--full">
              {t(locale, "common.close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
