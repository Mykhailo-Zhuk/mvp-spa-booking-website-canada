"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { t, type Locale } from "@/lib/i18n";
import { formatDateTime } from "@/lib/format";

interface Notice {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export default function NotificationBell({ userId, locale }: { userId: string; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notice[]>([]);
  const [activeTab, setActiveTab] = useState<"unread" | "history">("unread");
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    if (typeof window === "undefined" || !userId) return new Set();
    try {
      const stored = localStorage.getItem(`spa_read_notifs_${userId}`);
      if (stored) return new Set(JSON.parse(stored));
    } catch {
      // ignore
    }
    return new Set();
  });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/notifications?userId=${userId}&locale=${locale}`)
      .then((r) => r.json())
      .then((d) => setItems(d.notifications ?? []))
      .catch(() => {});
  }, [userId, locale]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const path = e.composedPath ? e.composedPath() : [];
      if (ref.current && (path.includes(ref.current) || ref.current.contains(e.target as Node))) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const saveReadIds = (newSet: Set<string>) => {
    setReadIds(newSet);
    try {
      localStorage.setItem(`spa_read_notifs_${userId}`, JSON.stringify(Array.from(newSet)));
    } catch {
      // ignore
    }
  };

  const markAsRead = (id: string) => {
    const next = new Set(readIds);
    next.add(id);
    saveReadIds(next);
  };

  const markAsUnread = (id: string) => {
    const next = new Set(readIds);
    next.delete(id);
    saveReadIds(next);
  };

  const markAllAsRead = () => {
    const next = new Set(readIds);
    items.forEach((item) => next.add(item.id));
    saveReadIds(next);
  };

  const unreadItems = useMemo(() => items.filter((n) => !readIds.has(n.id)), [items, readIds]);
  const historyItems = useMemo(() => items.filter((n) => readIds.has(n.id)), [items, readIds]);

  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t(locale, "notif.title")}
        aria-expanded={open}
        className="nav__link"
        style={{ background: "none", border: 0, cursor: "pointer", position: "relative" }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {unreadItems.length > 0 && <span className="spa-bell-count">{unreadItems.length}</span>}
      </button>

      {open && (
        <div onClick={(e) => e.stopPropagation()} className="spa-bell-popover">
          <div style={{ borderBottom: "1px solid var(--line)", background: "var(--surface)", padding: "12px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
              <span style={{ fontWeight: 500, fontSize: "var(--t-small)" }}>{t(locale, "notif.title")}</span>
              {activeTab === "unread" && unreadItems.length > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  style={{
                    background: "none",
                    border: 0,
                    padding: 0,
                    fontSize: "var(--t-label)",
                    color: "var(--ink)",
                    textDecoration: "underline",
                    cursor: "pointer",
                  }}
                >
                  {t(locale, "notif.markAllRead")}
                </button>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "10px" }}>
              <button
                type="button"
                onClick={() => setActiveTab("unread")}
                className={`spa-chip ${activeTab === "unread" ? "spa-chip--active" : ""}`}
                style={{ minHeight: "36px" }}
              >
                {t(locale, "notif.unread")} {unreadItems.length > 0 ? `(${unreadItems.length})` : ""}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={`spa-chip ${activeTab === "history" ? "spa-chip--active" : ""}`}
                style={{ minHeight: "36px" }}
              >
                {t(locale, "notif.history")} {historyItems.length > 0 ? `(${historyItems.length})` : ""}
              </button>
            </div>
          </div>

          <div style={{ maxHeight: "320px", overflowY: "auto" }}>
            {activeTab === "unread" ? (
              unreadItems.length === 0 ? (
                <div style={{ padding: "28px 16px", textAlign: "center", fontSize: "var(--t-small)", color: "var(--muted)" }}>
                  <p>{t(locale, "notif.noUnread").replace(" 🎉", "")}</p>
                  {historyItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("history")}
                      className="link"
                      style={{ background: "none", border: 0, marginTop: "10px", cursor: "pointer", fontSize: "var(--t-small)" }}
                    >
                      {t(locale, "notif.history")} ({historyItems.length})
                    </button>
                  )}
                </div>
              ) : (
                unreadItems.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      padding: "14px 16px",
                      borderBottom: "1px solid var(--line)",
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: "var(--t-small)", color: "var(--ink)" }}>{n.title}</div>
                      <p style={{ marginTop: "4px", fontSize: "var(--t-small)", color: "var(--muted)", lineHeight: 1.45 }}>
                        {n.body}
                      </p>
                      {n.createdAt && (
                        <span style={{ display: "block", marginTop: "6px", fontSize: "var(--t-label)", color: "var(--muted)" }}>
                          {formatDateTime(n.createdAt, locale)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => markAsRead(n.id)}
                      className="spa-btn spa-btn--outline spa-btn--sm"
                      style={{ minHeight: "34px", alignSelf: "start" }}
                    >
                      {t(locale, "notif.read")}
                    </button>
                  </div>
                ))
              )
            ) : historyItems.length === 0 ? (
              <div style={{ padding: "28px 16px", textAlign: "center", fontSize: "var(--t-small)", color: "var(--muted)" }}>
                {t(locale, "notif.noHistory")}
              </div>
            ) : (
              historyItems.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: "14px 16px",
                    borderBottom: "1px solid var(--line)",
                    background: "var(--surface)",
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: "var(--t-small)", color: "var(--ink)" }}>{n.title}</div>
                    <p style={{ marginTop: "4px", fontSize: "var(--t-small)", color: "var(--muted)", lineHeight: 1.45 }}>
                      {n.body}
                    </p>
                    {n.createdAt && (
                      <span style={{ display: "block", marginTop: "6px", fontSize: "var(--t-label)", color: "var(--muted)" }}>
                        {formatDateTime(n.createdAt, locale)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => markAsUnread(n.id)}
                    aria-label={t(locale, "notif.markUnread")}
                    className="spa-btn spa-btn--outline spa-btn--sm"
                    style={{ minHeight: "34px", alignSelf: "start" }}
                  >
                    Undo
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
