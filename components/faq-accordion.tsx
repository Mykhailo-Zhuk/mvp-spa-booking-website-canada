"use client";

import { useEffect, useState } from "react";
import { t, type Locale } from "@/lib/i18n";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  viewCount: number;
  helpfulCount: number;
  popularityScore: number;
}

export default function FaqAccordion({ serviceId, locale }: { serviceId: string; locale: Locale }) {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [viewed, setViewed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch(`/api/faq/${serviceId}?locale=${locale}`)
      .then((r) => r.json())
      .then((d) => setFaqs(d.faqs ?? []))
      .catch(() => {});
  }, [serviceId, locale]);

  if (faqs.length === 0) return null;

  const trackView = (id: string) => {
    if (viewed[id]) return;
    setViewed((prev) => ({ ...prev, [id]: true }));
    fetch(`/api/faq/${id}/view`, { method: "POST" }).catch(() => {});
    setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, viewCount: f.viewCount + 1 } : f)));
  };

  return (
    <div className="spa-stack-sm">
      <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "guide.faq")}</h2>
      <div className="faq">
        {faqs.map((f) => (
          <div key={f.id} className="faq__item" onClick={() => trackView(f.id)}>
            <h3>{f.question}</h3>
            <p>{f.answer}</p>
            <span className="t-label muted">
              {f.helpfulCount} helpful · {f.viewCount} views
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
