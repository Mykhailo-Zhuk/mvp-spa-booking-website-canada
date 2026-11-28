"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

const DEMO_USERS = [
  { email: "natalia@demo.ca", password: "password123", name: "Наталя · Toronto", role: "client" as const },
  { email: "priya@demo.ca", password: "password123", name: "Priya · Vancouver (first visit)", role: "client" as const },
  { email: "david@demo.ca", password: "password123", name: "David · Ottawa", role: "client" as const },
  { email: "sofia@demo.ca", password: "admin123", name: "Sofia · Banff (owner)", role: "admin" as const },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "";
  const isAdminLogin = next.includes("/admin");

  const [email, setEmail] = useState(isAdminLogin ? "sofia@demo.ca" : "natalia@demo.ca");
  const [password, setPassword] = useState(isAdminLogin ? "admin123" : "password123");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAdminLogin) {
      setEmail("sofia@demo.ca");
      setPassword("admin123");
    }
  }, [isAdminLogin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, destination: next }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Login failed");
        setBusy(false);
        return;
      }

      router.push(next || (data.isAdmin ? "/en/admin" : "/en"));
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setBusy(false);
    }
  };

  const selectPersona = (u: (typeof DEMO_USERS)[number]) => {
    if (isAdminLogin && u.role !== "admin") {
      setError(`Access denied: ${u.name} is a client account and cannot sign in to the admin portal.`);
      return;
    }
    setError(null);
    setEmail(u.email);
    setPassword(u.password);
  };

  return (
    <div style={{ width: "min(100%, 440px)" }} className="spa-stack">
      <div className="spa-stack-xs">
        <Link href="/en" className="nav__logo">
          <span className="mark" data-mark="dots" aria-hidden="true" />
          Rocky Mountain Serenity
        </Link>
        <h1 style={{ marginTop: "var(--s-4)", fontSize: "var(--t-h2)" }}>
          {isAdminLogin ? "Owner portal sign in" : "Account sign in"}
        </h1>
        <p className="t-small muted">
          {isAdminLogin
            ? "Owner and admin accounts only."
            : "Sign in to manage bookings, vouchers, and provincial tax defaults."}
        </p>
      </div>

      {isAdminLogin && (
        <div className="spa-alert">
          <strong>Owner access required:</strong> Client accounts cannot open the administration dashboard.
        </div>
      )}

      <form onSubmit={handleSubmit} className="spa-surface spa-stack-sm">
        <div>
          <label htmlFor="login-email" className="spa-label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@demo.ca"
            className="spa-input"
          />
        </div>

        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--s-2)" }}>
            <label htmlFor="login-password" className="spa-label" style={{ marginBottom: 0 }}>
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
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
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="spa-input"
          />
        </div>

        {error && <div className="spa-alert spa-alert--error">{error}</div>}

        <button type="submit" disabled={busy} className="spa-btn spa-btn--full">
          {busy ? "Signing in…" : isAdminLogin ? "Sign in as owner" : "Sign in"}
        </button>
      </form>

      <div className="spa-stack-xs">
        <p className="t-label muted">Quick-fill demo accounts</p>
        <div style={{ display: "grid", gap: "var(--s-2)" }}>
          {DEMO_USERS.map((u) => {
            const isRestrictedClient = isAdminLogin && u.role !== "admin";
            const isSelected = email === u.email;
            return (
              <button
                key={u.email}
                type="button"
                onClick={() => selectPersona(u)}
                disabled={busy}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  padding: "12px 16px",
                  border: isSelected ? "1px solid var(--action)" : "1px solid var(--line-strong)",
                  background: isSelected ? "var(--surface)" : "var(--bg)",
                  opacity: isRestrictedClient ? 0.5 : 1,
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <span>
                  <span style={{ display: "block", fontWeight: 500, fontSize: "var(--t-small)" }}>{u.name}</span>
                  <span style={{ display: "block", fontSize: "var(--t-label)", color: "var(--muted)" }}>
                    {u.email} · {u.password}
                  </span>
                </span>
                {u.role === "admin" && <span className="spa-tag spa-tag--inv">Admin</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Link href="/en" className="spa-back">
          <span aria-hidden="true">←</span>
          <span>Back to spa</span>
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main
      id="top"
      style={{
        minHeight: "100svh",
        display: "grid",
        placeItems: "center",
        padding: "var(--s-7) var(--gut)",
        background: "var(--bg)",
      }}
    >
      <Suspense fallback={<div className="muted">Loading…</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
