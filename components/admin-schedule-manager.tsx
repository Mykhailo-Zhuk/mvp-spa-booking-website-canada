"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { t, tri, type Locale } from "@/lib/i18n";
import { cad, isoDay, addDays } from "@/lib/format";

interface AdminSlot {
  id: string;
  serviceId: string;
  serviceName: string;
  serviceIcon: string;
  serviceSlug: string;
  durationMin: number;
  therapistId: string;
  therapistName: string;
  therapistAvatar: string;
  therapistGender: string;
  startTime: string;
  endTime: string;
  startLabel: string;
  endLabel: string;
  dateStr: string;
  isBooked: boolean;
  price: number;
  isFlashSale: boolean;
}

interface TherapistOption {
  id: string;
  name: string;
  gender: string;
  avatarEmoji: string;
}

interface ServiceOption {
  id: string;
  nameEn: string;
  nameFr: string;
  nameUk: string;
  slug: string;
  icon: string;
  basePrice: number;
  durationMin: number;
}

interface AdminScheduleManagerProps {
  locale: Locale;
  preselectedServiceId?: string;
}

export default function AdminScheduleManager({ locale, preselectedServiceId }: AdminScheduleManagerProps) {
  const [slots, setSlots] = useState<AdminSlot[]>([]);
  const [therapists, setTherapists] = useState<TherapistOption[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [serviceId, setServiceId] = useState<string>(preselectedServiceId || "all");
  const [therapistId, setTherapistId] = useState<string>("all");
  const [date, setDate] = useState<string>(isoDay(new Date()));
  const [hideUnavailable, setHideUnavailable] = useState<boolean>(true);

  const [editingSlot, setEditingSlot] = useState<AdminSlot | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("10:00");
  const [formServiceId, setFormServiceId] = useState("");
  const [formTherapistId, setFormTherapistId] = useState("");
  const [formPrice, setFormPrice] = useState(100);
  const [formIsBooked, setFormIsBooked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const quickDates = useMemo(
    () => [
      { label: locale === "uk" ? "Сьогодні" : locale === "fr" ? "Aujourd'hui" : "Today", val: isoDay(new Date()) },
      { label: locale === "uk" ? "Завтра" : locale === "fr" ? "Demain" : "Tomorrow", val: isoDay(addDays(new Date(), 1)) },
      { label: locale === "uk" ? "+2 дні" : locale === "fr" ? "+2 jours" : "+2 days", val: isoDay(addDays(new Date(), 2)) },
      { label: locale === "uk" ? "+3 дні" : locale === "fr" ? "+3 jours" : "+3 days", val: isoDay(addDays(new Date(), 3)) },
    ],
    [locale]
  );

  const loadSlots = useCallback(() => {
    setLoading(true);
    const q = new URLSearchParams();
    if (serviceId !== "all") q.set("serviceId", serviceId);
    if (therapistId !== "all") q.set("therapistId", therapistId);
    if (date) q.set("date", date);
    if (hideUnavailable) q.set("hideUnavailable", "true");

    fetch(`/api/admin/slots?${q}`)
      .then((r) => r.json())
      .then((d) => {
        setSlots(d.slots ?? []);
        if (d.therapists) setTherapists(d.therapists);
        if (d.services) setServices(d.services);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [serviceId, therapistId, date, hideUnavailable]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSlots();
  }, [loadSlots]);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const handleToggleAvailability = async (slot: AdminSlot) => {
    try {
      const res = await fetch(`/api/admin/slots/${slot.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBooked: !slot.isBooked }),
      });
      if (res.ok) {
        showToastMsg(slot.isBooked ? t(locale, "admin.statusAvailable") : t(locale, "admin.statusUnavailable"));
        loadSlots();
      }
    } catch {
      showToastMsg("Error updating slot");
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (!confirm(t(locale, "admin.confirmDeleteSlot"))) return;
    try {
      const res = await fetch(`/api/admin/slots/${slotId}`, { method: "DELETE" });
      if (res.ok) {
        showToastMsg(t(locale, "admin.slotDeleted"));
        loadSlots();
      }
    } catch {
      showToastMsg("Error deleting slot");
    }
  };

  const openEditModal = (slot: AdminSlot) => {
    setEditingSlot(slot);
    setIsNew(false);
    setError("");
    setFormDate(slot.dateStr);
    const timeMatch = slot.startTime.match(/T(\d{2}:\d{2})/);
    setFormTime(timeMatch ? timeMatch[1] : "10:00");
    setFormServiceId(slot.serviceId);
    setFormTherapistId(slot.therapistId);
    setFormPrice(slot.price);
    setFormIsBooked(slot.isBooked);
  };

  const openCreateModal = () => {
    setEditingSlot(null);
    setIsNew(true);
    setError("");
    setFormDate(date || isoDay(new Date()));
    setFormTime("11:00");
    const chosenSvc = services.find((s) => s.id === (serviceId !== "all" ? serviceId : services[0]?.id)) || services[0];
    setFormServiceId(chosenSvc?.id || "");
    const chosenTh =
      therapists.find((th) => th.id === (therapistId !== "all" ? therapistId : therapists[0]?.id)) || therapists[0];
    setFormTherapistId(chosenTh?.id || "");
    setFormPrice(chosenSvc?.basePrice || 100);
    setFormIsBooked(false);
  };

  const closeModal = () => {
    setEditingSlot(null);
    setIsNew(false);
    setError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!formDate || !formTime) {
      setError("Date and time are required");
      return;
    }
    if (!formServiceId || !formTherapistId) {
      setError("Service and therapist are required");
      return;
    }

    setBusy(true);
    try {
      const url = isNew ? "/api/admin/slots" : `/api/admin/slots/${editingSlot!.id}`;
      const method = isNew ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: formDate,
          time: formTime,
          serviceId: formServiceId,
          therapistId: formTherapistId,
          price: formPrice,
          isBooked: formIsBooked,
        }),
      });
      const data = await res.json();
      setBusy(false);

      if (res.ok) {
        showToastMsg(isNew ? t(locale, "admin.slotCreated") : t(locale, "admin.slotUpdated"));
        closeModal();
        loadSlots();
      } else {
        setError(data.error || "Failed to save slot");
      }
    } catch {
      setBusy(false);
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="spa-stack-sm">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--s-4)", flexWrap: "wrap" }}>
        <div>
          <h2 style={{ fontSize: "var(--t-h3)" }}>{t(locale, "admin.tabSchedule")}</h2>
          <p className="t-small muted">Update therapist time slots and toggle booking availability.</p>
        </div>
        <button type="button" onClick={openCreateModal} className="spa-btn spa-btn--sm">
          + {t(locale, "admin.addTime")}
        </button>
      </div>

      {/* Filters */}
      <div className="spa-surface spa-stack-sm">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--s-2)" }}>
          {quickDates.map((qd) => (
            <button
              key={qd.val}
              type="button"
              onClick={() => setDate(qd.val)}
              className={`spa-chip ${date === qd.val ? "spa-chip--active" : ""}`}
              style={{ minHeight: "38px" }}
            >
              {qd.label} ({qd.val.slice(5)})
            </button>
          ))}
          <input
            type="date"
            aria-label={t(locale, "admin.slotDate")}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="spa-input"
            style={{ width: "auto", minHeight: "38px" }}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--s-3)" }}>
          <select
            aria-label={t(locale, "admin.slotService")}
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="spa-select"
          >
            <option value="all">{locale === "uk" ? "Усі послуги" : locale === "fr" ? "Tous les soins" : "All services"}</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {tri(s.nameEn, s.nameFr, s.nameUk, locale)}
              </option>
            ))}
          </select>

          <select
            aria-label={t(locale, "admin.slotTherapist")}
            value={therapistId}
            onChange={(e) => setTherapistId(e.target.value)}
            className="spa-select"
          >
            <option value="all">{locale === "uk" ? "Усі майстри" : locale === "fr" ? "Tous les thérapeutes" : "All therapists"}</option>
            {therapists.map((th) => (
              <option key={th.id} value={th.id}>
                {th.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            role="switch"
            aria-checked={hideUnavailable}
            onClick={() => setHideUnavailable(!hideUnavailable)}
            className={`spa-chip ${hideUnavailable ? "spa-chip--active" : ""}`}
            style={{ minHeight: "48px" }}
          >
            {hideUnavailable ? t(locale, "admin.hideUnavailable") : t(locale, "admin.showAll")}
          </button>
        </div>
      </div>

      {/* Slots grid */}
      {loading ? (
        <div className="spa-box muted" style={{ paddingBlock: "40px", textAlign: "center" }}>
          {t(locale, "common.loading")}
        </div>
      ) : slots.length === 0 ? (
        <div className="spa-box spa-stack-sm" style={{ paddingBlock: "40px", textAlign: "center" }}>
          <p className="muted">No service times found for selected filters.</p>
          <div>
            <button type="button" onClick={openCreateModal} className="spa-btn spa-btn--outline spa-btn--sm">
              + {t(locale, "admin.addTime")}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "var(--s-3)" }}>
          {slots.map((s) => (
            <div key={s.id} className="spa-box spa-stack-sm" style={{ opacity: s.isBooked ? 0.72 : 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "var(--s-3)" }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{s.serviceName}</div>
                  <div className="t-small spa-num muted">
                    {s.startLabel} – {s.endLabel} ({s.durationMin} {t(locale, "common.min")})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleAvailability(s)}
                  className={`spa-tag ${s.isBooked ? "" : "spa-tag--inv"}`}
                  style={{ cursor: "pointer" }}
                >
                  {s.isBooked ? t(locale, "catalog.booked") : t(locale, "catalog.available")}
                </button>
              </div>

              <div className="spa-kv" style={{ borderTop: "1px solid var(--line)", paddingTop: "var(--s-2)" }}>
                <span className="spa-kv__k">{s.therapistName}</span>
                <span className="spa-kv__v">{cad(s.price)}</span>
              </div>

              <div style={{ display: "flex", gap: "var(--s-2)" }}>
                <button type="button" onClick={() => openEditModal(s)} className="spa-btn spa-btn--sm" style={{ flex: 1 }}>
                  {t(locale, "admin.changeTime")}
                </button>
                <button type="button" onClick={() => handleToggleAvailability(s)} className="spa-btn spa-btn--outline spa-btn--sm">
                  {s.isBooked ? "Open" : "Close"}
                </button>
                <button type="button" onClick={() => handleDeleteSlot(s.id)} className="spa-btn spa-btn--outline spa-btn--sm">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {(editingSlot || isNew) && (
        <div className="spa-modal-backdrop" onClick={closeModal}>
          <div className="spa-modal spa-stack-sm" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--line)", paddingBottom: "var(--s-3)" }}>
              <h3 style={{ fontSize: "var(--t-h3)" }}>{isNew ? t(locale, "admin.addTime") : t(locale, "admin.changeTime")}</h3>
              <button type="button" onClick={closeModal} className="spa-btn spa-btn--outline spa-btn--sm">
                {t(locale, "common.close")}
              </button>
            </div>

            {error && <div className="spa-alert spa-alert--error">{error}</div>}

            <form onSubmit={handleSave} className="spa-stack-sm">
              <div>
                <label htmlFor="slot-srv" className="spa-label">
                  {t(locale, "admin.slotService")}
                </label>
                <select
                  id="slot-srv"
                  value={formServiceId}
                  onChange={(e) => {
                    setFormServiceId(e.target.value);
                    const s = services.find((svc) => svc.id === e.target.value);
                    if (s) setFormPrice(s.basePrice);
                  }}
                  className="spa-select"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {tri(s.nameEn, s.nameFr, s.nameUk, locale)} ({s.durationMin} min · {cad(s.basePrice)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="slot-th" className="spa-label">
                  {t(locale, "admin.slotTherapist")}
                </label>
                <select id="slot-th" value={formTherapistId} onChange={(e) => setFormTherapistId(e.target.value)} className="spa-select">
                  {therapists.map((th) => (
                    <option key={th.id} value={th.id}>
                      {th.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--s-3)" }}>
                <div>
                  <label htmlFor="slot-date" className="spa-label">
                    {t(locale, "admin.slotDate")}
                  </label>
                  <input id="slot-date" type="date" required value={formDate} onChange={(e) => setFormDate(e.target.value)} className="spa-input" />
                </div>
                <div>
                  <label htmlFor="slot-time" className="spa-label">
                    {t(locale, "admin.slotTime")}
                  </label>
                  <input id="slot-time" type="time" required value={formTime} onChange={(e) => setFormTime(e.target.value)} className="spa-input" />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--s-3)" }}>
                <div>
                  <label htmlFor="slot-price" className="spa-label">
                    {t(locale, "admin.slotPrice")}
                  </label>
                  <input
                    id="slot-price"
                    type="number"
                    min="1"
                    step="1"
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="spa-input"
                  />
                </div>
                <div>
                  <label htmlFor="slot-status" className="spa-label">
                    {t(locale, "admin.slotStatus")}
                  </label>
                  <select
                    id="slot-status"
                    value={formIsBooked ? "booked" : "available"}
                    onChange={(e) => setFormIsBooked(e.target.value === "booked")}
                    className="spa-select"
                  >
                    <option value="available">{t(locale, "catalog.available")}</option>
                    <option value="booked">{t(locale, "catalog.booked")}</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: "var(--s-2)" }}>
                <button type="button" onClick={closeModal} className="spa-btn spa-btn--outline" style={{ flex: 1 }}>
                  {t(locale, "common.cancel")}
                </button>
                <button type="submit" disabled={busy} className="spa-btn" style={{ flex: 1 }}>
                  {busy ? t(locale, "admin.saving") : t(locale, "admin.save")}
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
