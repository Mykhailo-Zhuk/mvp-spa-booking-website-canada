"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { t, tri, type Locale } from "@/lib/i18n";
import { cad } from "@/lib/format";
import ChangePasswordCard from "./change-password-card";
import AdminScheduleManager from "./admin-schedule-manager";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
  province: string;
  totalBookingsCount: number;
  createdAt: string;
}

interface HotSlot {
  id: string;
  startTime: string;
  startLabel: string;
  dayLabel: string;
  weekday: number;
  hour: number;
  fillRate: number;
  price: number;
  originalPrice: number | null;
  isFlashSale: boolean;
  service: { name: string; icon: string };
  therapist: { name: string; avatarEmoji: string };
}
interface ActivePromo {
  id: string;
  discountPercent: number;
  originalPrice: number;
  discountedPrice: number;
  endTime: string;
  service: string;
}
interface Stats {
  revenue_today_label: string;
  flash_revenue_today: number;
  active_promos: ActivePromo[];
  delivery: { push_delivered: number; sms_delivered: number; total: number };
}
interface DeliveryRes {
  targeted: number;
  push_delivered: number;
  sms_delivered: number;
  failed: number;
}

export interface AdminService {
  id: string;
  slug: string;
  category: string;
  nameEn: string;
  nameFr: string;
  nameUk: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionUk: string;
  basePrice: number;
  durationMin: number;
  icon: string;
  openSlotsCount: number;
  totalSlotsCount: number;
  bookingsCount: number;
  faqsCount: number;
  guestGuideStepsCount: number;
}

const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DURATIONS = [1, 2, 4, 8];
const COMMON_CATEGORIES = ["massage", "ritual", "facial", "package"];

function stripEmoji(s: string): string {
  return s.replace(/^[\p{Emoji}\uFE0F\u200D]+\s*/u, "").replace(/\s*[\p{Emoji}\uFE0F\u200D]+$/u, "");
}

export default function AdminDashboard({ locale }: { locale: Locale }) {
  const [tab, setTab] = useState<"promos" | "services" | "schedule" | "settings">("promos");
  const [preselectedScheduleServiceId, setPreselectedScheduleServiceId] = useState<string>("");
  const [hot, setHot] = useState<HotSlot[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [services, setServices] = useState<AdminService[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [resettingUser, setResettingUser] = useState<AdminUser | null>(null);
  const [newClientPassword, setNewClientPassword] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalSlot, setModalSlot] = useState<HotSlot | null>(null);
  const [percent, setPercent] = useState(20);
  const [hours, setHours] = useState(2);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string>("");
  const [now, setNow] = useState(0);

  const [serviceSearch, setServiceSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [expandedLangs, setExpandedLangs] = useState<Record<string, boolean>>({});
  const [editingService, setEditingService] = useState<AdminService | null>(null);
  const [isNewService, setIsNewService] = useState(false);
  const [serviceBusy, setServiceBusy] = useState(false);
  const [serviceError, setServiceError] = useState("");
  const [serviceForm, setServiceForm] = useState({
    slug: "",
    category: "massage",
    icon: "💆",
    basePrice: 100,
    durationMin: 60,
    nameEn: "",
    nameFr: "",
    nameUk: "",
    descriptionEn: "",
    descriptionFr: "",
    descriptionUk: "",
  });

  const loadData = () =>
    Promise.all([
      fetch("/api/admin/hot-slots").then((r) => r.json()),
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/admin/services").then((r) => r.json()),
    ]).then(([h, s, srv]) => {
      setHot(h.hot_slots ?? []);
      setStats(s);
      setServices(srv.services ?? []);
    });

  useEffect(() => {
    let cancelled = false;
    loadData()
      .then(() => {
        if (!cancelled) setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const refresh = () => loadData().catch(() => {});

  const loadUsers = () => {
    setLoadingUsers(true);
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []))
      .catch(() => {})
      .finally(() => setLoadingUsers(false));
  };

  useEffect(() => {
    if (tab === "settings") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadUsers();
    }
  }, [tab]);

  const handleResetClientPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingUser || !newClientPassword.trim()) return;

    setResetBusy(true);
    setResetError(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: resettingUser.id,
          newPassword: newClientPassword.trim(),
        }),
      });
      const data = await res.json();
      setResetBusy(false);

      if (res.ok) {
        setToast(`Password updated for ${resettingUser.name}`);
        setTimeout(() => setToast(""), 4000);
        setResettingUser(null);
        setNewClientPassword("");
      } else {
        setResetError(data.error ?? "Failed to update password");
      }
    } catch {
      setResetBusy(false);
      setResetError("Network error. Please try again.");
    }
  };

  const ignite = async () => {
    if (!modalSlot) return;
    setBusy(true);
    const res = await fetch("/api/admin/create-flash-sale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: modalSlot.id, discountPercent: percent, durationHours: hours }),
    });
    const data = await res.json();
    setBusy(false);
    setModalSlot(null);
    if (res.ok) {
      const d: DeliveryRes = data.notification_delivery ?? {};
      setToast(
        `Flash sale live: ${cad(data.discounted_price)} (was ${cad(data.original_price)}). ` +
          `Push: ${d.push_delivered ?? 0}, SMS: ${d.sms_delivered ?? 0}, targeted: ${d.targeted ?? 0}`
      );
      refresh();
    } else {
      setToast(data.error ?? "Failed");
    }
    setTimeout(() => setToast(""), 6000);
  };

  const openEditModal = (service: AdminService) => {
    setIsNewService(false);
    setEditingService(service);
    setServiceError("");
    setServiceForm({
      slug: service.slug,
      category: service.category,
      icon: service.icon,
      basePrice: service.basePrice,
      durationMin: service.durationMin,
      nameEn: service.nameEn,
      nameFr: service.nameFr,
      nameUk: service.nameUk,
      descriptionEn: service.descriptionEn,
      descriptionFr: service.descriptionFr,
      descriptionUk: service.descriptionUk,
    });
  };

  const openCreateModal = () => {
    setIsNewService(true);
    setEditingService(null);
    setServiceError("");
    setServiceForm({
      slug: "",
      category: "massage",
      icon: "💆",
      basePrice: 100,
      durationMin: 60,
      nameEn: "",
      nameFr: "",
      nameUk: "",
      descriptionEn: "",
      descriptionFr: "",
      descriptionUk: "",
    });
  };

  const closeServiceModal = () => {
    setEditingService(null);
    setIsNewService(false);
    setServiceError("");
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setServiceError("");

    if (!serviceForm.nameEn.trim()) {
      setServiceError(
        locale === "uk"
          ? "Вкажіть назву англійською"
          : locale === "fr"
            ? "Veuillez indiquer le nom en anglais"
            : "English name is required"
      );
      return;
    }
    if (serviceForm.basePrice <= 0) {
      setServiceError("Price must be greater than 0");
      return;
    }
    if (serviceForm.durationMin <= 0) {
      setServiceError("Duration must be greater than 0");
      return;
    }

    setServiceBusy(true);
    try {
      const isEdit = !isNewService && editingService;
      const url = isEdit ? `/api/admin/services/${editingService.id}` : "/api/admin/services";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serviceForm),
      });
      const data = await res.json();
      setServiceBusy(false);

      if (res.ok) {
        closeServiceModal();
        setToast(isEdit ? t(locale, "admin.serviceUpdated") : t(locale, "admin.serviceCreated"));
        setTimeout(() => setToast(""), 5000);
        refresh();
      } else {
        setServiceError(data.error ?? "Failed to save service");
      }
    } catch {
      setServiceBusy(false);
      setServiceError("Network error. Please try again.");
    }
  };

  const toggleLangExpand = (id: string) => {
    setExpandedLangs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      const matchesCategory = categoryFilter === "all" || s.category.toLowerCase() === categoryFilter.toLowerCase();
      if (!matchesCategory) return false;
      if (!serviceSearch.trim()) return true;
      const q = serviceSearch.toLowerCase();
      return (
        s.nameEn.toLowerCase().includes(q) ||
        s.nameFr.toLowerCase().includes(q) ||
        s.nameUk.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        s.descriptionEn.toLowerCase().includes(q)
      );
    });
  }, [services, categoryFilter, serviceSearch]);

  const uniqueCategories = useMemo(() => Array.from(new Set(services.map((s) => s.category))), [services]);

  const newPrice = modalSlot ? Math.round(modalSlot.price * (1 - percent / 100) * 100) / 100 : 0;
  const risk = modalSlot ? modalSlot.price - newPrice : 0;

  return (
    <div className="spa-stack">
      <div className="spa-stack-xs">
        <h1>{t(locale, "admin.title")}</h1>
        <p className="t-small muted">Sofia Dubois · Rocky Mountain Serenity, Banff</p>
      </div>

      {/* Summary metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "var(--s-3)" }}>
        <button
          type="button"
          onClick={() => setTab("promos")}
          className="spa-surface"
          style={{ textAlign: "left", cursor: "pointer", borderColor: tab === "promos" ? "var(--action)" : "var(--line)" }}
        >
          <div className="t-stat spa-num">{hot.length}</div>
          <div className="t-label muted" style={{ marginTop: "var(--s-2)" }}>
            {stripEmoji(t(locale, "admin.hotSlots"))}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTab("promos")}
          className="spa-surface"
          style={{ textAlign: "left", cursor: "pointer" }}
        >
          <div className="t-stat spa-num">{stats?.active_promos.length ?? "…"}</div>
          <div className="t-label muted" style={{ marginTop: "var(--s-2)" }}>
            {t(locale, "admin.activePromos")}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTab("services")}
          className="spa-surface"
          style={{ textAlign: "left", cursor: "pointer", borderColor: tab === "services" ? "var(--action)" : "var(--line)" }}
        >
          <div className="t-stat spa-num">{services.length}</div>
          <div className="t-label muted" style={{ marginTop: "var(--s-2)" }}>
            {t(locale, "admin.servicesCount")}
          </div>
        </button>

        <div className="spa-surface">
          <div className="t-stat spa-num">{stats?.revenue_today_label ?? "…"}</div>
          <div className="t-label muted" style={{ marginTop: "var(--s-2)" }}>
            {t(locale, "admin.revenueToday")}
          </div>
        </div>
      </div>

      {/* Section selector */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s-2)", borderBottom: "1px solid var(--line)", paddingBottom: "var(--s-4)" }}>
        <button type="button" onClick={() => setTab("promos")} className={`spa-chip ${tab === "promos" ? "spa-chip--active" : ""}`}>
          {t(locale, "admin.tabPromos")} ({hot.length})
        </button>
        <button type="button" onClick={() => setTab("services")} className={`spa-chip ${tab === "services" ? "spa-chip--active" : ""}`}>
          {t(locale, "admin.tabServices")} ({services.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setPreselectedScheduleServiceId("");
            setTab("schedule");
          }}
          className={`spa-chip ${tab === "schedule" ? "spa-chip--active" : ""}`}
        >
          {t(locale, "admin.tabSchedule")}
        </button>
        <button type="button" onClick={() => setTab("settings")} className={`spa-chip ${tab === "settings" ? "spa-chip--active" : ""}`}>
          {t(locale, "admin.tabSettings")}
        </button>
      </div>

      {/* TAB 1: PROMOS & HOT SLOTS */}
      {tab === "promos" && (
        <div className="spa-stack">
          <div className="spa-stack-sm">
            <div>
              <h2 style={{ fontSize: "var(--t-h3)" }}>{stripEmoji(t(locale, "admin.hotSlots"))}</h2>
              <p className="t-small muted">
                {t(locale, "admin.hotSlotsSub")} ({t(locale, "admin.last7")})
              </p>
            </div>

            {loading ? (
              <div className="spa-box muted" style={{ paddingBlock: "40px", textAlign: "center" }}>
                {t(locale, "common.loading")}
              </div>
            ) : hot.length === 0 ? (
              <div className="spa-box muted" style={{ paddingBlock: "40px", textAlign: "center" }}>
                {stripEmoji(t(locale, "admin.noHot"))}
              </div>
            ) : (
              <div className="spa-stack-xs">
                {hot.map((s) => (
                  <div
                    key={s.id}
                    className="spa-box"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "var(--s-4)",
                      flexWrap: "wrap",
                      borderLeft: "3px solid #9e2a2b",
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="spa-num" style={{ fontWeight: 500 }}>
                        {WEEKDAYS_EN[s.weekday]} {s.dayLabel.slice(5)} · {s.startLabel}
                      </div>
                      <div className="t-small muted">
                        {s.service.name} · {s.therapist.name}
                      </div>
                      <div className="t-label" style={{ marginTop: "4px", color: "#9e2a2b" }}>
                        {t(locale, "admin.fillRate")}: {Math.round(s.fillRate * 100)}%
                        {s.isFlashSale && s.originalPrice ? ` · ${cad(s.originalPrice)} → ${cad(s.price)}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setModalSlot(s);
                        setPercent(20);
                        setHours(2);
                      }}
                      className="spa-btn spa-btn--sm"
                    >
                      {stripEmoji(t(locale, "admin.flash"))}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {stats && stats.active_promos.length > 0 && (
            <div className="spa-stack-xs">
              <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "admin.activePromos")}</h2>
              {stats.active_promos.map((p) => {
                const leftMs = new Date(p.endTime).getTime() - now;
                const left = leftMs > 0 ? `${Math.floor(leftMs / 60000)}m` : t(locale, "admin.deactivated");
                return (
                  <div
                    key={p.id}
                    className="spa-surface"
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--s-4)", flexWrap: "wrap" }}
                  >
                    <span style={{ fontWeight: 500 }}>
                      {p.service} · −{p.discountPercent}%
                    </span>
                    <span className="spa-num">
                      {cad(p.originalPrice)} → <strong>{cad(p.discountedPrice)}</strong>
                    </span>
                    <span className="t-small muted spa-num">{left}</span>
                  </div>
                );
              })}
            </div>
          )}

          {stats && (
            <div className="spa-box spa-stack-xs">
              <h2 style={{ fontSize: "var(--t-card)", fontWeight: 500 }}>{t(locale, "admin.delivery")}</h2>
              <p className="t-small">
                Push: <strong>{stats.delivery.push_delivered}</strong> · SMS: <strong>{stats.delivery.sms_delivered}</strong> ·{" "}
                {t(locale, "admin.delivered")}: <strong>{stats.delivery.total}</strong>
              </p>
              <p className="t-label muted">
                Simulated push delivery with SMS fallback for offline tokens and in-app notification logs.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SERVICES */}
      {tab === "services" && (
        <div className="spa-stack-sm">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--s-4)", flexWrap: "wrap" }}>
            <div>
              <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "admin.tabServices")}</h2>
              <p className="t-small muted">{t(locale, "admin.servicesSub")}</p>
            </div>
            <button type="button" onClick={openCreateModal} className="spa-btn spa-btn--sm">
              + {t(locale, "admin.addService")}
            </button>
          </div>

          <div className="spa-surface spa-stack-sm">
            <input
              type="text"
              placeholder={t(locale, "admin.searchServices")}
              value={serviceSearch}
              onChange={(e) => setServiceSearch(e.target.value)}
              className="spa-input"
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s-2)" }}>
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className={`spa-chip ${categoryFilter === "all" ? "spa-chip--active" : ""}`}
                style={{ minHeight: "38px" }}
              >
                {t(locale, "admin.allCategories")}
              </button>
              {uniqueCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`spa-chip ${categoryFilter === cat ? "spa-chip--active" : ""}`}
                  style={{ minHeight: "38px", textTransform: "capitalize" }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="spa-box muted" style={{ paddingBlock: "40px", textAlign: "center" }}>
              {t(locale, "common.loading")}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="spa-box muted" style={{ paddingBlock: "40px", textAlign: "center" }}>
              No services match your search filter.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "var(--s-4)" }}>
              {filteredServices.map((s) => {
                const isExpanded = !!expandedLangs[s.id];
                const localizedName = tri(s.nameEn, s.nameFr, s.nameUk, locale);
                const localizedDesc = tri(s.descriptionEn, s.descriptionFr, s.descriptionUk, locale);

                return (
                  <div key={s.id} className="spa-box spa-stack-sm" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div className="spa-stack-xs">
                      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "var(--s-2)" }}>
                        <h3 style={{ fontSize: "var(--t-card)", fontWeight: 500 }}>{localizedName}</h3>
                        <span className="spa-tag" style={{ textTransform: "capitalize" }}>
                          {s.category}
                        </span>
                      </div>
                      <div className="t-small spa-num">
                        <strong>{cad(s.basePrice)}</strong> · {s.durationMin} {t(locale, "common.min")} ·{" "}
                        <span className="muted">
                          {s.openSlotsCount > 0 ? `${s.openSlotsCount} ${t(locale, "admin.openSlots")}` : t(locale, "admin.noOpenSlots")}
                        </span>
                      </div>
                      <p className="t-small muted">{localizedDesc || "No description provided"}</p>

                      {isExpanded && (
                        <div className="spa-surface spa-stack-xs" style={{ padding: "var(--s-3)", fontSize: "var(--t-label)" }}>
                          <div>
                            <strong>EN:</strong> {s.nameEn} — {s.descriptionEn}
                          </div>
                          <div>
                            <strong>FR:</strong> {s.nameFr} — {s.descriptionFr}
                          </div>
                          <div>
                            <strong>UK:</strong> {s.nameUk} — {s.descriptionUk}
                          </div>
                        </div>
                      )}

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "var(--t-label)" }}>
                        <span className="muted">
                          {s.bookingsCount} {t(locale, "admin.totalBookings")} · {s.faqsCount} FAQs
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleLangExpand(s.id)}
                          style={{ background: "none", border: 0, padding: 0, textDecoration: "underline", cursor: "pointer" }}
                        >
                          {isExpanded ? t(locale, "admin.hideTranslations") : t(locale, "admin.showTranslations")}
                        </button>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "var(--s-2)", borderTop: "1px solid var(--line)", paddingTop: "var(--s-3)" }}>
                      <button type="button" onClick={() => openEditModal(s)} className="spa-btn spa-btn--sm" style={{ flex: 1 }}>
                        {t(locale, "admin.edit")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreselectedScheduleServiceId(s.id);
                          setTab("schedule");
                        }}
                        className="spa-btn spa-btn--outline spa-btn--sm"
                        style={{ flex: 1 }}
                      >
                        {t(locale, "admin.manageTimes")}
                      </button>
                      <Link href={`/${locale}/services/${s.slug}`} target="_blank" className="spa-btn spa-btn--outline spa-btn--sm">
                        {t(locale, "admin.viewOnSite")}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SCHEDULE */}
      {tab === "schedule" && (
        <AdminScheduleManager locale={locale} preselectedServiceId={preselectedScheduleServiceId} />
      )}

      {/* TAB 4: SETTINGS & PASSWORDS */}
      {tab === "settings" && (
        <div className="spa-stack">
          <div style={{ maxWidth: "480px" }} className="spa-stack-xs">
            <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "admin.settingsTitle")}</h2>
            <ChangePasswordCard locale={locale} title={t(locale, "admin.changeOwnPassword")} />
          </div>

          <div className="spa-stack-sm">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--s-4)" }}>
              <div>
                <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "admin.clientPasswords")}</h2>
                <p className="t-small muted">Manage client accounts and reset customer passwords.</p>
              </div>
              <button type="button" onClick={loadUsers} disabled={loadingUsers} className="spa-btn spa-btn--outline spa-btn--sm">
                {loadingUsers ? "Refreshing…" : "Refresh"}
              </button>
            </div>

            {loadingUsers ? (
              <div className="spa-box muted" style={{ paddingBlock: "32px", textAlign: "center" }}>
                {t(locale, "common.loading")}
              </div>
            ) : (
              <div className="spa-stack-xs">
                {users.map((u) => (
                  <div
                    key={u.id}
                    className="spa-box"
                    style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--s-4)", flexWrap: "wrap" }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--s-2)" }}>
                        <span style={{ fontWeight: 500 }}>{u.name}</span>
                        <span className={`spa-tag ${u.isAdmin ? "spa-tag--inv" : ""}`}>
                          {u.isAdmin ? "Owner" : "Client"}
                        </span>
                      </div>
                      <p className="t-label muted">
                        {u.email} · {u.totalBookingsCount} bookings · {u.province}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setResettingUser(u);
                        setNewClientPassword("");
                        setResetError(null);
                      }}
                      className="spa-btn spa-btn--outline spa-btn--sm"
                    >
                      {t(locale, "admin.resetClientPassword")}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reset Client Password Modal */}
      {resettingUser && (
        <div className="spa-modal-backdrop" onClick={() => setResettingUser(null)}>
          <div className="spa-modal spa-stack-sm" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: "var(--t-h3)" }}>Reset password</h3>
              <button type="button" onClick={() => setResettingUser(null)} className="spa-btn spa-btn--outline spa-btn--sm">
                {t(locale, "common.close")}
              </button>
            </div>
            <p className="t-small muted">
              {resettingUser.name} ({resettingUser.email})
            </p>
            <form onSubmit={handleResetClientPassword} className="spa-stack-sm">
              <div>
                <label htmlFor="reset-pw-input" className="spa-label">
                  New password
                </label>
                <input
                  id="reset-pw-input"
                  type="text"
                  required
                  value={newClientPassword}
                  onChange={(e) => setNewClientPassword(e.target.value)}
                  className="spa-input"
                />
              </div>
              {resetError && <div className="spa-alert spa-alert--error">{resetError}</div>}
              <div style={{ display: "flex", gap: "var(--s-2)" }}>
                <button type="button" onClick={() => setResettingUser(null)} className="spa-btn spa-btn--outline" style={{ flex: 1 }}>
                  {t(locale, "common.cancel")}
                </button>
                <button type="submit" disabled={resetBusy} className="spa-btn" style={{ flex: 1 }}>
                  {resetBusy ? "Saving…" : "Save password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Flash Sale Modal */}
      {modalSlot && (
        <div className="spa-modal-backdrop" onClick={() => setModalSlot(null)}>
          <div className="spa-modal spa-stack-sm" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "admin.flashModal")}</h2>
            <p className="t-small muted">
              {WEEKDAYS_EN[modalSlot.weekday]} {modalSlot.dayLabel.slice(5)} · {modalSlot.startLabel} — {modalSlot.service.name} (
              {cad(modalSlot.price)})
            </p>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "var(--t-small)", fontWeight: 500 }}>
                <span>
                  {t(locale, "admin.discount")}: {percent}%
                </span>
                <span className="spa-num">
                  {t(locale, "admin.newPrice")}: {cad(newPrice)}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                step={5}
                value={percent}
                onChange={(e) => setPercent(Number(e.target.value))}
                style={{ width: "100%", marginTop: "var(--s-2)", accentColor: "var(--action)" }}
              />
            </div>

            <div>
              <p className="spa-label">{t(locale, "admin.duration")}</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--s-2)" }}>
                {DURATIONS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHours(h)}
                    className={`spa-chip ${hours === h ? "spa-chip--active" : ""}`}
                  >
                    {h} {t(locale, "admin.hours")}
                  </button>
                ))}
              </div>
            </div>

            <div className="spa-alert">
              {t(locale, "admin.risk")}: <strong className="spa-num">{cad(risk)}</strong> ({t(locale, "admin.perSlot")})
            </div>

            <div style={{ display: "flex", gap: "var(--s-2)" }}>
              <button type="button" onClick={() => setModalSlot(null)} className="spa-btn spa-btn--outline" style={{ flex: 1 }}>
                {t(locale, "common.cancel")}
              </button>
              <button type="button" onClick={ignite} disabled={busy} className="spa-btn" style={{ flex: 1 }}>
                {busy ? "Sending…" : `${t(locale, "admin.activate")} −${percent}%`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Create Service Modal */}
      {(editingService || isNewService) && (
        <div className="spa-modal-backdrop" onClick={closeServiceModal}>
          <div className="spa-modal spa-stack-sm" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--line)", paddingBottom: "var(--s-3)" }}>
              <h2 style={{ fontSize: "var(--t-h3)" }}>
                {isNewService ? t(locale, "admin.addService") : t(locale, "admin.editService")}
              </h2>
              <button type="button" onClick={closeServiceModal} className="spa-btn spa-btn--outline spa-btn--sm">
                {t(locale, "common.close")}
              </button>
            </div>

            <form onSubmit={handleSaveService} className="spa-stack-sm">
              {serviceError && <div className="spa-alert spa-alert--error">{serviceError}</div>}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--s-3)" }}>
                <div>
                  <label htmlFor="srv-cat" className="spa-label">
                    {t(locale, "admin.category")}
                  </label>
                  <input
                    id="srv-cat"
                    type="text"
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    className="spa-input"
                    list="category-suggestions"
                  />
                  <datalist id="category-suggestions">
                    {COMMON_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="srv-price" className="spa-label">
                    {t(locale, "admin.basePrice")}
                  </label>
                  <input
                    id="srv-price"
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={serviceForm.basePrice}
                    onChange={(e) => setServiceForm({ ...serviceForm, basePrice: parseFloat(e.target.value) || 0 })}
                    className="spa-input"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="srv-dur" className="spa-label">
                  {t(locale, "admin.durationMin")}
                </label>
                <input
                  id="srv-dur"
                  type="number"
                  step="5"
                  min="5"
                  required
                  value={serviceForm.durationMin}
                  onChange={(e) => setServiceForm({ ...serviceForm, durationMin: parseInt(e.target.value) || 0 })}
                  className="spa-input"
                />
              </div>

              <div className="spa-surface spa-stack-xs">
                <label htmlFor="srv-name-en" className="spa-label">
                  {t(locale, "admin.nameEn")} *
                </label>
                <input
                  id="srv-name-en"
                  type="text"
                  required
                  value={serviceForm.nameEn}
                  onChange={(e) => setServiceForm({ ...serviceForm, nameEn: e.target.value })}
                  className="spa-input"
                />
                <label htmlFor="srv-name-fr" className="spa-label">
                  {t(locale, "admin.nameFr")}
                </label>
                <input
                  id="srv-name-fr"
                  type="text"
                  value={serviceForm.nameFr}
                  onChange={(e) => setServiceForm({ ...serviceForm, nameFr: e.target.value })}
                  className="spa-input"
                />
                <label htmlFor="srv-name-uk" className="spa-label">
                  {t(locale, "admin.nameUk")}
                </label>
                <input
                  id="srv-name-uk"
                  type="text"
                  value={serviceForm.nameUk}
                  onChange={(e) => setServiceForm({ ...serviceForm, nameUk: e.target.value })}
                  className="spa-input"
                />
              </div>

              <div className="spa-surface spa-stack-xs">
                <label htmlFor="srv-desc-en" className="spa-label">
                  {t(locale, "admin.descEn")}
                </label>
                <textarea
                  id="srv-desc-en"
                  rows={2}
                  value={serviceForm.descriptionEn}
                  onChange={(e) => setServiceForm({ ...serviceForm, descriptionEn: e.target.value })}
                  className="spa-textarea"
                />
                <label htmlFor="srv-desc-fr" className="spa-label">
                  {t(locale, "admin.descFr")}
                </label>
                <textarea
                  id="srv-desc-fr"
                  rows={2}
                  value={serviceForm.descriptionFr}
                  onChange={(e) => setServiceForm({ ...serviceForm, descriptionFr: e.target.value })}
                  className="spa-textarea"
                />
                <label htmlFor="srv-desc-uk" className="spa-label">
                  {t(locale, "admin.descUk")}
                </label>
                <textarea
                  id="srv-desc-uk"
                  rows={2}
                  value={serviceForm.descriptionUk}
                  onChange={(e) => setServiceForm({ ...serviceForm, descriptionUk: e.target.value })}
                  className="spa-textarea"
                />
              </div>

              <div style={{ display: "flex", gap: "var(--s-2)" }}>
                <button type="button" onClick={closeServiceModal} className="spa-btn spa-btn--outline" style={{ flex: 1 }}>
                  {t(locale, "common.cancel")}
                </button>
                <button type="submit" disabled={serviceBusy} className="spa-btn" style={{ flex: 1 }}>
                  {serviceBusy ? t(locale, "admin.saving") : t(locale, "admin.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="spa-toast">{toast}</div>}
    </div>
  );
}
