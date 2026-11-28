"use client";

import { useState } from "react";
import { t, type Locale } from "@/lib/i18n";

export default function ChangePasswordCard({
  locale,
  title,
  onPasswordChanged,
}: {
  locale: Locale;
  title?: string;
  onPasswordChanged?: () => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: t(locale, "profile.passwordMismatch") });
      return;
    }
    if (newPassword.length < 4) {
      setMessage({ type: "error", text: "New password must be at least 4 characters long." });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: "error", text: data.error ?? "Failed to update password" });
        setBusy(false);
        return;
      }

      setMessage({ type: "success", text: t(locale, "profile.passwordSuccess") });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setBusy(false);
      onPasswordChanged?.();
    } catch {
      setMessage({ type: "error", text: "Network error. Please try again." });
      setBusy(false);
    }
  };

  return (
    <div className="spa-box spa-stack-sm">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--line)", paddingBottom: "var(--s-3)" }}>
        <h2 style={{ fontSize: "var(--t-card)", fontWeight: 500 }}>
          {title ?? t(locale, "profile.changePassword")}
        </h2>
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          style={{ background: "none", border: 0, padding: 0, fontSize: "var(--t-label)", textDecoration: "underline", cursor: "pointer" }}
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="spa-stack-sm">
        <div>
          <label htmlFor="pw-current" className="spa-label">
            {t(locale, "profile.currentPassword")}
          </label>
          <input
            id="pw-current"
            type={showPassword ? "text" : "password"}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="spa-input"
          />
        </div>

        <div>
          <label htmlFor="pw-new" className="spa-label">
            {t(locale, "profile.newPassword")}
          </label>
          <input
            id="pw-new"
            type={showPassword ? "text" : "password"}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="spa-input"
          />
        </div>

        <div>
          <label htmlFor="pw-confirm" className="spa-label">
            {t(locale, "profile.confirmPassword")}
          </label>
          <input
            id="pw-confirm"
            type={showPassword ? "text" : "password"}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="spa-input"
          />
        </div>

        {message && (
          <div className={`spa-alert ${message.type === "error" ? "spa-alert--error" : ""}`}>{message.text}</div>
        )}

        <button type="submit" disabled={busy} className="spa-btn spa-btn--full">
          {busy ? "Updating…" : t(locale, "profile.updatePassword")}
        </button>
      </form>
    </div>
  );
}
