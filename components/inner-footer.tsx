import Link from "next/link";
import { t, type Locale } from "@/lib/i18n";

export default function InnerFooter({ locale, base }: { locale: Locale; base: string }) {
  return (
    <footer className="inner-footer">
      <div className="inner-wrap inner-footer__row">
        <span>Banff Avenue, Banff · 10:00 to 20:00 · Rocky Mountain Serenity</span>
        <div className="inner-footer__links">
          <Link href={base}>{t(locale, "nav.home")}</Link>
          <Link href={`${base}/services`}>{t(locale, "nav.treatments")}</Link>
          <Link href={`${base}/bookings`}>{t(locale, "nav.bookings")}</Link>
          <Link href="/login">{t(locale, "nav.signIn")}</Link>
          <Link href={`${base}/admin`}>{t(locale, "nav.admin")}</Link>
        </div>
      </div>
    </footer>
  );
}
