import Link from "next/link";
import LangSwitcher from "./lang-switcher";
import NotificationBell from "./notification-bell";
import { t, type Locale } from "@/lib/i18n";
import type { User } from "@/app/generated/prisma/client";

const MENU_TREATMENTS = {
  en: {
    massageLabel: "Massage",
    ritualLabel: "Rituals and packages",
    itemsLeft: [
      { slug: "back-massage", name: "Back Massage", sub: "60 min · $100 CAD" },
      { slug: "hot-stone", name: "Hot Stone Massage", sub: "75 min · $120 CAD" },
      { slug: "swedish", name: "Swedish Massage", sub: "60 min · $110 CAD" },
      { slug: "deep-tissue", name: "Deep Tissue Massage", sub: "60 min · $130 CAD" },
    ],
    itemsRight: [
      { href: "/services/aromatherapy", name: "Aromatherapy", sub: "50 min · $95 CAD" },
      { href: "/services/smudge-ceremony", name: "Smudge Ceremony", sub: "90 min · $150 CAD" },
      { href: "/packages/nordic-relaxation", name: "Nordic Relaxation", sub: "180 min · $189 CAD" },
      { href: "/packages/romantic-duo", name: "Romantic Duo", sub: "150 min · $260 CAD" },
    ],
    hoursLine: "Banff Avenue, Banff · Daily 10:00 to 20:00",
  },
  fr: {
    massageLabel: "Massages",
    ritualLabel: "Rituels et forfaits",
    itemsLeft: [
      { slug: "back-massage", name: "Massage du dos", sub: "60 min · 100 $ CAD" },
      { slug: "hot-stone", name: "Pierres chaudes", sub: "75 min · 120 $ CAD" },
      { slug: "swedish", name: "Massage suédois", sub: "60 min · 110 $ CAD" },
      { slug: "deep-tissue", name: "Tissus profonds", sub: "60 min · 130 $ CAD" },
    ],
    itemsRight: [
      { href: "/services/aromatherapy", name: "Aromathérapie", sub: "50 min · 95 $ CAD" },
      { href: "/services/smudge-ceremony", name: "Cérémonie de fumigation", sub: "90 min · 150 $ CAD" },
      { href: "/packages/nordic-relaxation", name: "Relaxation nordique", sub: "180 min · 189 $ CAD" },
      { href: "/packages/romantic-duo", name: "Duo romantique", sub: "150 min · 260 $ CAD" },
    ],
    hoursLine: "Banff Avenue, Banff · Tous les jours de 10 h à 20 h",
  },
  uk: {
    massageLabel: "Масажі",
    ritualLabel: "Ритуали та пакети",
    itemsLeft: [
      { slug: "back-massage", name: "Масаж спини", sub: "60 хв · 100 $ CAD" },
      { slug: "hot-stone", name: "Гаряче каміння", sub: "75 хв · 120 $ CAD" },
      { slug: "swedish", name: "Шведський масаж", sub: "60 хв · 110 $ CAD" },
      { slug: "deep-tissue", name: "Глибокий масаж", sub: "60 хв · 130 $ CAD" },
    ],
    itemsRight: [
      { href: "/services/aromatherapy", name: "Ароматерапія", sub: "50 хв · 95 $ CAD" },
      { href: "/services/smudge-ceremony", name: "Smudge-церемонія", sub: "90 хв · 150 $ CAD" },
      { href: "/packages/nordic-relaxation", name: "Нордичне розслаблення", sub: "180 хв · 189 $ CAD" },
      { href: "/packages/romantic-duo", name: "Романтичний дует", sub: "150 хв · 260 $ CAD" },
    ],
    hoursLine: "Banff Avenue, Banff · Щодня з 10:00 до 20:00",
  },
};

export default function Header({ user, locale, base }: { user: User | null; locale: Locale; base: string }) {
  const firstName = user?.name.split(" ")[0] ?? "";
  const menu = MENU_TREATMENTS[locale];

  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          {t(locale, "nav.skip")}
        </a>
        <Link className="nav__logo" href={base}>
          <span className="mark" data-mark="dots" aria-hidden="true" />
          Rocky Mountain Serenity
        </Link>

        <nav className="nav__links" aria-label="Main">
          <div className="nav__item">
            <Link className="nav__link" href={`${base}/services`}>
              {t(locale, "nav.treatments")}
              <svg className="chev" viewBox="0 0 12 12" aria-hidden="true">
                <path
                  d="M3 4.5l3 3 3-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <div className="nav__menu">
              <div className="wrap grid">
                <div className="menu-col span-4">
                  <p className="t-label">{menu.massageLabel}</p>
                  {menu.itemsLeft.map((item) => (
                    <Link key={item.slug} href={`${base}/services/${item.slug}`}>
                      {item.name}
                      <span>{item.sub}</span>
                    </Link>
                  ))}
                </div>
                <div className="menu-col span-4">
                  <p className="t-label">{menu.ritualLabel}</p>
                  {menu.itemsRight.map((item) => (
                    <Link key={item.href} href={`${base}${item.href}`}>
                      {item.name}
                      <span>{item.sub}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="nav__item">
            <Link className="nav__link" href={`${base}#treatments`}>
              {t(locale, "nav.packages")}
            </Link>
          </div>
          <div className="nav__item">
            <Link className="nav__link" href={`${base}#visit`}>
              {t(locale, "nav.visit")}
            </Link>
          </div>
          <div className="nav__item">
            <Link className="nav__link" href={`${base}/bookings`}>
              {t(locale, "nav.bookings")}
            </Link>
          </div>

          <div className="nav__sheet-foot">
            <span>{menu.hoursLine}</span>
          </div>
        </nav>

        <div className="nav__actions">
          {user && <NotificationBell userId={user.id} locale={locale} />}
          <LangSwitcher locale={locale} />
          {user?.isAdmin && (
            <Link className="nav__link" href={`${base}/admin`}>
              {t(locale, "nav.admin")}
            </Link>
          )}
          {user ? (
            <Link className="nav__link" href={`${base}/profile`}>
              {firstName}
            </Link>
          ) : (
            <Link className="nav__link" href="/login">
              {t(locale, "nav.signIn")}
            </Link>
          )}
          <Link className="btn btn--primary" href={`${base}/services`}>
            {t(locale, "home.hero.cta")}
          </Link>
        </div>

        <button className="nav__toggle" type="button" aria-expanded="false" aria-label={t(locale, "nav.menu")}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  );
}
