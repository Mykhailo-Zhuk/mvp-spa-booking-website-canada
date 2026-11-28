"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { t, type Locale } from "@/lib/i18n";
import { cad, formatDateTime } from "@/lib/format";
import { generateVoucherPdf } from "@/lib/demo/voucher";

interface BookingRow {
  id: string;
  bookingCode: string;
  status: string;
  createdAt: string;
  service: string;
  serviceIcon: string;
  therapist: string;
  therapistEmoji: string;
  startTime: string;
  endTime: string;
  basePrice: number;
  taxAmount: number;
  tipAmount: number;
  totalPaid: number;
  taxRate: number;
}

export default function BookingsList({ userId, locale }: { userId: string; locale: Locale }) {
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/bookings?userId=${userId}&locale=${locale}`)
      .then((r) => r.json())
      .then((d) => setRows(d.bookings ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId, locale]);

  const download = async (b: BookingRow) => {
    await generateVoucherPdf({
      bookingCode: b.bookingCode,
      spaName: "Rocky Mountain Serenity",
      service: b.service,
      therapist: b.therapist,
      dateTimeLabel: formatDateTime(b.startTime, locale),
      guestName: "Guest",
      totalLabel: cad(b.totalPaid),
      provinceNote: `Paid ${cad(b.totalPaid)} incl. ${(b.taxRate * 100).toFixed(1)}% tax${b.tipAmount > 0 ? ` + tip ${cad(b.tipAmount)}` : ""}`,
    });
  };

  return (
    <div className="spa-stack">
      <h1>{t(locale, "nav.bookings")}</h1>

      {loading ? (
        <div className="spa-box muted" style={{ paddingBlock: "48px", textAlign: "center" }}>
          {t(locale, "common.loading")}
        </div>
      ) : rows.length === 0 ? (
        <div className="spa-surface spa-stack-sm" style={{ textAlign: "center", paddingBlock: "48px" }}>
          <p className="muted">{t(locale, "book.noBookings")}</p>
          <div>
            <Link href={`/${locale}/services`} className="spa-btn">
              {t(locale, "home.hero.cta")}
            </Link>
          </div>
        </div>
      ) : (
        <div className="spa-stack-sm">
          {rows.map((b) => (
            <div key={b.id} className="spa-surface spa-stack-sm">
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "var(--s-4)" }}>
                <div>
                  <h2 style={{ fontSize: "var(--t-card)", fontWeight: 500 }}>{b.service}</h2>
                  <p className="t-small muted">
                    {b.therapist} · {formatDateTime(b.startTime, locale)}
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="spa-num" style={{ fontWeight: 500 }}>
                    {cad(b.totalPaid)}
                  </div>
                  <span className="spa-tag" style={{ marginTop: "4px", textTransform: "capitalize" }}>
                    {b.status}
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "var(--s-4)",
                  borderTop: "1px solid var(--line)",
                  paddingTop: "var(--s-3)",
                  flexWrap: "wrap",
                }}
              >
                <span className="mono t-label muted">{b.bookingCode}</span>
                <button type="button" onClick={() => download(b)} className="spa-btn spa-btn--outline spa-btn--sm">
                  {t(locale, "book.downloadVoucher")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
