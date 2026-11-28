import { redirect } from "next/navigation";
import SignOutButton from "@/components/sign-out-button";
import ChangePasswordCard from "@/components/change-password-card";
import InnerFooter from "@/components/inner-footer";
import { getCurrentUser } from "@/lib/auth";
import { PROVINCES } from "@/lib/taxes";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  const base = `/${locale}`;

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${base}/profile`);

  const province = PROVINCES[user.province];

  return (
    <>
      <main id="top" className="inner-main">
        <div className="inner-wrap--narrow spa-stack">
          <div>
            <h1>{t(locale, "nav.profile")}</h1>
          </div>

          <div className="spa-surface spa-stack-sm">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <div>
                <h2 style={{ fontSize: "var(--t-h3)" }}>{user.name}</h2>
                <p className="t-small muted">{user.email}</p>
              </div>
              {user.isAdmin && <span className="spa-tag spa-tag--inv">Admin</span>}
            </div>

            <div style={{ borderTop: "1px solid var(--line)", paddingTop: "var(--s-3)" }}>
              <div className="spa-kv">
                <span className="spa-kv__k">{t(locale, "price.province")}</span>
                <span className="spa-kv__v">
                  {province?.name} ({province?.label})
                </span>
              </div>
              <div className="spa-kv">
                <span className="spa-kv__k">{t(locale, "nav.bookings")}</span>
                <span className="spa-kv__v">{user.totalBookingsCount}</span>
              </div>
              <div className="spa-kv">
                <span className="spa-kv__k">Phone</span>
                <span className="spa-kv__v">{user.phone ?? "—"}</span>
              </div>
            </div>
          </div>

          <ChangePasswordCard locale={locale} />
          <SignOutButton locale={locale} />
        </div>
      </main>
      <InnerFooter locale={locale} base={base} />
    </>
  );
}
