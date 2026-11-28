"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { t, type Locale } from "@/lib/i18n";
import { cad, isoDay, addDays, weekdayLabel } from "@/lib/format";
import { PROVINCE_LIST, DEFAULT_PROVINCE } from "@/lib/taxes";

interface Therapist {
  id: string;
  name: string;
  gender: string;
  avatarEmoji: string;
}
interface Slot {
  id: string;
  startTime: string;
  startLabel: string;
  durationMin: number;
  isBooked: boolean;
  isFlashSale: boolean;
  price: number;
  originalPrice: number | null;
  therapist: Therapist;
  service: { id: string; name: string; slug: string; icon: string };
}
interface ServiceOption {
  id: string;
  name: string;
  icon: string;
  slug: string;
}
interface PriceRes {
  base_price: number;
  tax: number;
  tip: number;
  total: number;
  tax_label: string;
  suggested_tip: number;
}

const GENDERS = ["any", "female", "male"] as const;

export default function CatalogClient({
  locale,
  base,
  services,
}: {
  locale: Locale;
  base: string;
  services: ServiceOption[];
}) {
  const searchParams = useSearchParams();
  const initialService = searchParams.get("service") ?? "";
  const initialDate = searchParams.get("date") ?? isoDay(new Date());
  const [date, setDate] = useState<string>(initialDate);
  const [gender, setGender] = useState<(typeof GENDERS)[number]>("any");
  const [serviceId, setServiceId] = useState<string>(() => {
    if (!initialService) return "";
    const found = services.find((s) => s.id === initialService || s.slug === initialService);
    return found ? found.id : initialService;
  });
  const [province, setProvince] = useState<string>(DEFAULT_PROVINCE);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [tipOn, setTipOn] = useState(false);
  const [price, setPrice] = useState<{ slotId: string; data: PriceRes } | null>(null);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(new Date(), i)), []);

  useEffect(() => {
    const sParam = searchParams.get("service");
    if (sParam !== null) {
      const found = services.find((s) => s.id === sParam || s.slug === sParam);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setServiceId(found ? found.id : sParam);
    }
  }, [searchParams, services]);

  useEffect(() => {
    let cancelled = false;
    const q = new URLSearchParams({ date, gender });
    if (serviceId) q.set("serviceId", serviceId);
    q.set("locale", locale);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetch(`/api/availability?${q}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setSlots(d.slots ?? []);
        setSelected(null);
        setPrice(null);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date, gender, serviceId, locale]);

  useEffect(() => {
    if (!selected) return;
    let cancelled = false;
    fetch("/api/calculate-price", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: selected.id, province, tipPercent: tipOn ? 0.15 : 0 }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setPrice({ slotId: selected.id, data: d });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selected, province, tipOn]);

  const shownPrice = price && selected && price.slotId === selected.id ? price.data : null;
  const openSlots = slots.filter((s) => !s.isBooked);

  return (
    <div className="spa-stack">
      <div className="spa-stack-xs">
        <h1>{t(locale, "catalog.title")}</h1>
        <p className="t-lead muted">{t(locale, "catalog.subtitle")}</p>
      </div>

      {/* Filters & date row */}
      <div className="spa-surface spa-stack-sm">
        <div>
          <p className="spa-label">{t(locale, "catalog.date")}</p>
          <div style={{ display: "flex", gap: "var(--s-2)", overflowX: "auto", paddingBottom: "4px" }} className="no-scrollbar">
            {days.map((d) => {
              const key = isoDay(d);
              const active = key === date;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDate(key)}
                  className={`spa-chip ${active ? "spa-chip--active" : ""}`}
                  style={{ flexDirection: "column", minWidth: "72px", minHeight: "56px", gap: "2px" }}
                >
                  <span style={{ fontSize: "var(--t-label)", opacity: active ? 0.85 : 0.7 }}>
                    {weekdayLabel(d, locale).slice(0, 3)}
                  </span>
                  <span className="spa-num" style={{ fontSize: "var(--t-body)", fontWeight: 500 }}>
                    {d.getDate()}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "var(--s-4)" }}>
          <div>
            <p className="spa-label">{t(locale, "catalog.therapistGender")}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "var(--s-2)" }}>
              {GENDERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(gender === g && g !== "any" ? "any" : g)}
                  className={`spa-chip ${gender === g ? "spa-chip--active" : ""}`}
                >
                  {g === "any"
                    ? t(locale, "catalog.any")
                    : g === "female"
                      ? t(locale, "catalog.female")
                      : t(locale, "catalog.male")}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="catalog-service-filter" className="spa-label">
              {t(locale, "catalog.serviceType")}
            </label>
            <select
              id="catalog-service-filter"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="spa-select"
            >
              <option value="">{t(locale, "catalog.allServices")}</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main split: Slot list left + Sticky tax calculator right */}
      <div className="spa-split">
        <div className="spa-stack-sm">
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "var(--s-4)" }}>
            <h2 style={{ fontSize: "var(--t-h3)" }}>
              {t(locale, "catalog.freeSlots")} ({openSlots.length})
            </h2>
            {(serviceId || gender !== "any") && (
              <button
                type="button"
                onClick={() => {
                  setServiceId("");
                  setGender("any");
                }}
                style={{
                  background: "none",
                  border: 0,
                  padding: 0,
                  fontSize: "var(--t-small)",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                {t(locale, "catalog.allServices")}
              </button>
            )}
          </div>

          {loading ? (
            <div className="spa-box muted" style={{ paddingBlock: "48px", textAlign: "center" }}>
              {t(locale, "common.loading")}
            </div>
          ) : openSlots.length === 0 ? (
            <div className="spa-box spa-stack-sm" style={{ paddingBlock: "40px", textAlign: "center" }}>
              <p className="muted">{t(locale, "catalog.noSlots")}</p>
              {(serviceId || gender !== "any") && (
                <div style={{ display: "flex", justifyContent: "center", gap: "var(--s-2)", flexWrap: "wrap" }}>
                  {serviceId && (
                    <button type="button" onClick={() => setServiceId("")} className="spa-chip">
                      {t(locale, "catalog.allServices")}
                    </button>
                  )}
                  {gender !== "any" && (
                    <button type="button" onClick={() => setGender("any")} className="spa-chip">
                      {t(locale, "catalog.any")}
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "var(--s-3)" }}>
              {openSlots.map((s) => {
                const isSel = selected?.id === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelected(s)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "var(--s-3)",
                      padding: "var(--s-4)",
                      border: isSel ? "2px solid var(--action)" : "1px solid var(--line-strong)",
                      background: isSel ? "var(--surface)" : "var(--bg)",
                      textAlign: "left",
                      cursor: "pointer",
                      minHeight: "76px",
                    }}
                  >
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <span className="spa-num" style={{ display: "block", fontWeight: 500, fontSize: "var(--t-body)" }}>
                        {s.startLabel} · {s.durationMin} {t(locale, "common.min")}
                      </span>
                      <span style={{ display: "block", fontSize: "var(--t-small)", color: "var(--muted)", marginTop: "2px" }}>
                        {s.service.name} · {s.therapist.name}
                      </span>
                    </span>
                    <span className="spa-num" style={{ textAlign: "right", flexShrink: 0 }}>
                      {s.isFlashSale && s.originalPrice ? (
                        <>
                          <span
                            style={{
                              display: "block",
                              fontSize: "var(--t-label)",
                              color: "var(--muted)",
                              textDecoration: "line-through",
                            }}
                          >
                            {cad(s.originalPrice)}
                          </span>
                          <span style={{ display: "block", fontWeight: 600, fontSize: "var(--t-body)", color: "#8c2d19" }}>
                            {cad(s.price)}
                          </span>
                        </>
                      ) : (
                        <span style={{ display: "block", fontWeight: 500, fontSize: "var(--t-body)" }}>{cad(s.price)}</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky price & tax calculator */}
        <aside style={{ position: "sticky", top: "calc(var(--nav) + 24px)" }} className="spa-surface spa-stack-sm">
          <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "book.summary")}</h2>

          {!selected ? (
            <p className="t-small muted">{t(locale, "price.selectTreatment")}</p>
          ) : (
            <div className="spa-stack-sm">
              <div style={{ borderBottom: "1px solid var(--line)", paddingBottom: "var(--s-3)" }}>
                <div style={{ fontWeight: 500 }}>{selected.service.name}</div>
                <div className="t-small muted">
                  {selected.therapist.name} · {selected.startLabel} · {selected.durationMin} {t(locale, "common.min")}
                </div>
              </div>

              <div>
                <label htmlFor="catalog-province" className="spa-label">
                  {t(locale, "price.province")}
                </label>
                <select
                  id="catalog-province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="spa-select"
                >
                  {PROVINCE_LIST.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name} — {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setTipOn((v) => !v)}
                role="switch"
                aria-checked={tipOn}
                className="spa-chip"
                style={{
                  width: "100%",
                  justifyContent: "space-between",
                  minHeight: "48px",
                  background: tipOn ? "var(--bg)" : "transparent",
                  borderColor: tipOn ? "var(--action)" : "var(--line-strong)",
                }}
              >
                <span>{t(locale, "price.tipToggle")}</span>
                <span className="spa-tag">{tipOn ? "15%" : "0%"}</span>
              </button>

              {shownPrice && (
                <div>
                  <div className="spa-kv">
                    <span className="spa-kv__k">{t(locale, "price.base")}</span>
                    <span className="spa-kv__v">{cad(shownPrice.base_price)}</span>
                  </div>
                  <div className="spa-kv">
                    <span className="spa-kv__k">
                      {t(locale, "price.tax")} ({shownPrice.tax_label})
                    </span>
                    <span className="spa-kv__v">{cad(shownPrice.tax)}</span>
                  </div>
                  {tipOn && (
                    <div className="spa-kv">
                      <span className="spa-kv__k">{t(locale, "price.tip")} (15%)</span>
                      <span className="spa-kv__v">{cad(shownPrice.tip)}</span>
                    </div>
                  )}
                  <div className="spa-kv" style={{ borderTop: "1px solid var(--line-strong)", paddingTop: "var(--s-3)" }}>
                    <span style={{ fontWeight: 500 }}>
                      {t(locale, "price.total")}{" "}
                      <span className="t-label muted">({t(locale, "price.taxIncluded")})</span>
                    </span>
                    <span className="spa-kv__v" style={{ fontSize: "var(--t-lead)" }}>
                      {cad(shownPrice.total)}
                    </span>
                  </div>
                </div>
              )}

              <Link
                href={`${base}/book/${selected.id}?province=${province}&tip=${tipOn ? 15 : 0}`}
                className="spa-btn spa-btn--full"
              >
                {t(locale, "common.book")} · {shownPrice ? cad(shownPrice.total) : "…"}
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
