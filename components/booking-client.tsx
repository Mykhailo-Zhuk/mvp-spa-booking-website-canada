"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { t, type Locale } from "@/lib/i18n";
import { cad, formatDateTime } from "@/lib/format";
import { PROVINCE_LIST, taxInfo } from "@/lib/taxes";
import { DEMO_CARDS, type DemoCard } from "@/lib/demo/payment";
import { downloadIcs } from "@/lib/demo/calendar";
import { generateVoucherPdf } from "@/lib/demo/voucher";

export interface BookingSlotData {
  id: string;
  startTime: string;
  endTime: string;
  durationMin: number;
  price: number;
  originalPrice: number | null;
  isFlashSale: boolean;
  isBooked: boolean;
  therapist: { name: string; avatarEmoji: string; gender: string };
  service: { name: string; slug: string; icon: string; basePrice: number };
}
export interface BookingUserData {
  id: string;
  name: string;
  email: string;
  province: string;
}

interface BookResult {
  status: "confirmed" | "failed";
  reason?: string;
  booking: {
    booking_code: string;
    service: string;
    start_time: string;
    therapist: string;
    base_price: number;
    tax: number;
    tip: number;
    total: number;
    tax_label: string;
  };
}

export default function BookingClient({
  slot,
  user,
  locale,
  base,
  initialProvince,
  initialTip,
}: {
  slot: BookingSlotData;
  user: BookingUserData | null;
  locale: Locale;
  base: string;
  initialProvince: string;
  initialTip: boolean;
}) {
  const [province, setProvince] = useState(initialProvince || user?.province || "ON");
  const [tipOn, setTipOn] = useState(initialTip);
  const [card, setCard] = useState<DemoCard>(DEMO_CARDS[0]);
  const [phase, setPhase] = useState<"confirm" | "paying" | "success" | "failed">("confirm");
  const [result, setResult] = useState<BookResult | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [addedToCalendar, setAddedToCalendar] = useState(false);
  const [error, setError] = useState<string>("");

  const pInfo = taxInfo(province);
  const taxAmount = Math.round(slot.price * pInfo.rate * 100) / 100;
  const tipAmount = tipOn ? Math.round(slot.price * 0.15 * 100) / 100 : 0;
  const total = Math.round((slot.price + taxAmount + tipAmount) * 100) / 100;

  const pay = useCallback(async () => {
    if (!user) {
      setError("Please sign in first");
      return;
    }
    setPhase("paying");
    setError("");
    const res = await fetch("/api/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slotId: slot.id,
        userId: user.id,
        province,
        tipPercent: tipOn ? 0.15 : 0,
        cardLast4: card.last4,
        locale,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Booking failed");
      setPhase("confirm");
      return;
    }
    setResult(data);
    if (data.status === "confirmed") {
      const qr = await QRCode.toDataURL(data.booking.booking_code, {
        width: 320,
        margin: 1,
        color: { dark: "#06525c", light: "#f7f9f8" },
      });
      setQrDataUrl(qr);
      setPhase("success");
    } else {
      setPhase("failed");
    }
  }, [slot, user, province, tipOn, card, locale]);

  const addToCalendar = () => {
    downloadIcs({
      title: `Spa: ${result?.booking.service ?? slot.service.name}`,
      description: `Booking ${result?.booking.booking_code} at Rocky Mountain Serenity Spa, Banff.`,
      location: "Rocky Mountain Serenity Spa, Banff Avenue, Banff, AB",
      start: new Date(slot.startTime),
      end: new Date(slot.endTime),
      bookingCode: result?.booking.booking_code,
    });
    setAddedToCalendar(true);
  };

  const downloadVoucher = async () => {
    if (!result) return;
    await generateVoucherPdf({
      bookingCode: result.booking.booking_code,
      spaName: "Rocky Mountain Serenity",
      service: result.booking.service,
      therapist: result.booking.therapist,
      dateTimeLabel: formatDateTime(slot.startTime, locale),
      guestName: user?.name ?? "Guest",
      totalLabel: cad(result.booking.total),
      provinceNote: `Paid: ${cad(result.booking.total)} incl. ${result.booking.tax_label}${result.booking.tip > 0 ? ` + tip ${cad(result.booking.tip)}` : ""}`,
    });
  };

  if (phase === "success" && result) {
    return (
      <div className="spa-stack">
        <div className="spa-inv spa-stack-xs">
          <p className="t-label">{t(locale, "book.code")}: {result.booking.booking_code}</p>
          <h1>{t(locale, "book.success").replace("!", "")}</h1>
          <p className="t-small">{t(locale, "book.demoSuccess")}</p>
        </div>

        <div className="spa-surface spa-stack-sm">
          <div style={{ textAlign: "center" }}>
            <img
              src={qrDataUrl}
              alt={`Booking QR ${result.booking.booking_code}`}
              width={180}
              height={180}
              style={{ marginInline: "auto", width: "180px", height: "180px", border: "1px solid var(--line-strong)" }}
            />
            <p className="t-small muted" style={{ marginTop: "var(--s-2)" }}>
              {t(locale, "book.qrHint")}
            </p>
          </div>
          <div>
            <div className="spa-kv">
              <span className="spa-kv__k">{t(locale, "book.code")}</span>
              <span className="spa-kv__v mono">{result.booking.booking_code}</span>
            </div>
            <div className="spa-kv">
              <span className="spa-kv__k">{t(locale, "book.service")}</span>
              <span className="spa-kv__v">{result.booking.service}</span>
            </div>
            <div className="spa-kv">
              <span className="spa-kv__k">{t(locale, "book.therapist")}</span>
              <span className="spa-kv__v">{result.booking.therapist}</span>
            </div>
            <div className="spa-kv">
              <span className="spa-kv__k">{t(locale, "book.dateTime")}</span>
              <span className="spa-kv__v">{formatDateTime(slot.startTime, locale)}</span>
            </div>
            <div className="spa-kv">
              <span className="spa-kv__k">{t(locale, "price.total")}</span>
              <span className="spa-kv__v">{cad(result.booking.total)}</span>
            </div>
          </div>
        </div>

        <div className="spa-stack-xs">
          <button type="button" onClick={addToCalendar} className="spa-btn spa-btn--full">
            {addedToCalendar ? t(locale, "book.addedToCalendar") : t(locale, "book.addToCalendar")}
          </button>
          <button type="button" onClick={downloadVoucher} className="spa-btn spa-btn--outline spa-btn--full">
            {t(locale, "book.downloadVoucher")}
          </button>
          <Link href={`${base}/bookings`} className="spa-btn spa-btn--outline spa-btn--full">
            {t(locale, "book.seeBookings")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="spa-stack">
      <div className="spa-stack-xs">
        <Link href={`${base}/services`} className="spa-back">
          <span aria-hidden="true">←</span>
          <span>{t(locale, "common.back")}</span>
        </Link>
        <h1>{t(locale, "book.confirm")}</h1>
      </div>

      {/* Summary */}
      <div className="spa-surface spa-stack-sm">
        <div>
          <h2 style={{ fontSize: "var(--t-h3)" }}>{slot.service.name}</h2>
          <p className="t-small muted">{slot.therapist.name}</p>
        </div>
        <div>
          <div className="spa-kv">
            <span className="spa-kv__k">{t(locale, "book.dateTime")}</span>
            <span className="spa-kv__v">{formatDateTime(slot.startTime, locale)}</span>
          </div>
          <div className="spa-kv">
            <span className="spa-kv__k">{t(locale, "book.duration")}</span>
            <span className="spa-kv__v">
              {slot.durationMin} {t(locale, "common.min")}
            </span>
          </div>
          <div className="spa-kv">
            <span className="spa-kv__k">{t(locale, "book.contact")}</span>
            <span className="spa-kv__v">{user?.name ?? "—"}</span>
          </div>
        </div>
        {slot.isFlashSale && slot.originalPrice && (
          <div className="spa-alert">
            {t(locale, "catalog.freeSlots")}: {cad(slot.originalPrice)} → {cad(slot.price)}
          </div>
        )}
      </div>

      {/* Province + tip */}
      <div className="spa-box spa-stack-sm">
        <div>
          <label htmlFor="book-province" className="spa-label">
            {t(locale, "price.province")}
          </label>
          <select
            id="book-province"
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
            borderColor: tipOn ? "var(--action)" : "var(--line-strong)",
            background: tipOn ? "var(--surface)" : "transparent",
          }}
        >
          <span>{t(locale, "price.tipToggle")}</span>
          <span className="spa-tag">{tipOn ? "15%" : "0%"}</span>
        </button>
      </div>

      {/* Price breakdown */}
      <div className="spa-box">
        <div className="spa-kv">
          <span className="spa-kv__k">{t(locale, "price.base")}</span>
          <span className="spa-kv__v">{cad(slot.price)}</span>
        </div>
        <div className="spa-kv">
          <span className="spa-kv__k">
            {t(locale, "price.tax")} ({pInfo.label})
          </span>
          <span className="spa-kv__v">{cad(taxAmount)}</span>
        </div>
        {tipOn && (
          <div className="spa-kv">
            <span className="spa-kv__k">{t(locale, "price.tip")} (15%)</span>
            <span className="spa-kv__v">{cad(tipAmount)}</span>
          </div>
        )}
        <div className="spa-kv" style={{ borderTop: "1px solid var(--line-strong)", paddingTop: "var(--s-3)" }}>
          <span style={{ fontWeight: 500 }}>{t(locale, "price.total")}</span>
          <span className="spa-kv__v" style={{ fontSize: "var(--t-lead)" }}>
            {cad(total)}
          </span>
        </div>
      </div>

      {/* Payment method */}
      <div className="spa-box spa-stack-xs">
        <p className="spa-label">{t(locale, "book.payWith")}</p>
        <div style={{ display: "grid", gap: "var(--s-2)" }}>
          {DEMO_CARDS.map((c) => {
            const active = card.last4 === c.last4;
            return (
              <button
                key={c.last4}
                type="button"
                onClick={() => setCard(c)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  minHeight: "48px",
                  padding: "0 var(--s-4)",
                  border: active ? "2px solid var(--action)" : "1px solid var(--line-strong)",
                  background: active ? "var(--surface)" : "var(--bg)",
                  fontWeight: active ? 500 : 400,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span>{c.label}</span>
                {active && <span className="spa-tag spa-tag--inv">Selected</span>}
              </button>
            );
          })}
        </div>
        <p className="t-label muted">{t(locale, "book.demoPay")} · Card ending 0002 simulates a decline.</p>
      </div>

      {error && <div className="spa-alert spa-alert--error">{error}</div>}
      {phase === "failed" && result && (
        <div className="spa-alert spa-alert--error">
          {t(locale, "book.paymentFailed")} ({result.reason})
        </div>
      )}

      <button type="button" onClick={pay} disabled={phase === "paying"} className="spa-btn spa-btn--full">
        {phase === "paying" ? t(locale, "book.paying") : `${t(locale, "common.payNow")} · ${cad(total)}`}
      </button>
    </div>
  );
}
