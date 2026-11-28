import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { t, tri, type Locale } from "@/lib/i18n";
import { cad, formatTime } from "@/lib/format";
import { SPA_PHOTOS, packagePhoto } from "@/lib/photos";

export const dynamic = "force-dynamic";

const COPY = {
  en: {
    visitHeading: "Visit the spa in Banff",
    directions: "Get directions",
    hoursHeading: "Opening hours",
    monFri: "Monday to Friday",
    satSun: "Saturday and Sunday",
    hoursValue: "10:00 to 20:00",
    arrivalLabel: "Arrival",
    arrivalValue: "15 minutes before your treatment",
    parkingLabel: "Parking",
    parkingValue: "Free on-site lot beside reception",
    treatmentsHeading: "Spa treatments and packages",
    treatmentsLead: "Real therapist slots in CAD. Provincial tax is shown before you pay.",
    allTreatments: "All treatments",
    groupOne: "Massage and rituals",
    groupTwo: "Deep work and rituals",
    nextSlotPrefix: "Next open slot today:",
    newbieCta: "First visit? Read the five-step arrival guide",
    seeOpenTimes: "See open times",
    viewPackage: "View package",
    firstVisitLink: "Read the arrival guide",
    ritualHeading: "Banff thermal spa circuit",
    ritualLead: "Move between dry cedar heat, cold mountain air, and warm tea at your own pace.",
    chapters: [
      {
        title: "1. Wood-heated sauna stove",
        body: "Dry heat at 85°C loosens tight shoulders before basalt stone or deep tissue massage.",
        photo: SPA_PHOTOS.chapterStones,
      },
      {
        title: "2. Cedar sauna bench",
        body: "Slatted red-cedar benches and herbal steam open the airways for fifteen minutes at a time.",
        photo: SPA_PHOTOS.chapterBench,
      },
      {
        title: "3. Banff mountain air and tea",
        body: "Step into the Bow Valley breeze, wrap in a cotton robe, and refill with hot ginger tea.",
        photo: SPA_PHOTOS.chapterValley,
      },
    ],
    closeHeading: "Book a spa treatment",
    closeLead: "Open daily 10:00 to 20:00. Real therapist slots with Canadian provincial tax shown upfront.",
    ritualNav: "Circuit",
    creditsSummary: "Photographs via Wikimedia Commons",
    creditsDetail:
      "Boom Lake by Jakub Fryš (CC BY-SA 4.0); Banff from Sulphur Mountain by Ethan Sahagun (CC BY-SA 4.0); sauna interior by Ypsilon from Finland (CC0); striped linen pillow by Nik Lanús (CC0); sauna stones stove by MattiPaavola (CC BY-SA 3.0); cedar sauna stool by MKFI (Public domain); Bow Valley and Mount Rundle by Khoshhat (CC BY-SA 4.0); grey linen throw by Bekah Russom (CC0), all via Wikimedia Commons.",
  },
  fr: {
    visitHeading: "Visiter le spa à Banff",
    directions: "Itinéraire",
    hoursHeading: "Heures d'ouverture",
    monFri: "Lundi au vendredi",
    satSun: "Samedi et dimanche",
    hoursValue: "10 h à 20 h",
    arrivalLabel: "Arrivée",
    arrivalValue: "15 minutes avant votre soin",
    parkingLabel: "Stationnement",
    parkingValue: "Gratuit sur place près de l'accueil",
    treatmentsHeading: "Soins spa et forfaits",
    treatmentsLead: "Vrais créneaux de thérapeutes en dollars canadiens. Taxes affichées avant paiement.",
    allTreatments: "Tous les soins",
    groupOne: "Massages et rituels",
    groupTwo: "Travail profond et rituels",
    nextSlotPrefix: "Prochain créneau libre :",
    newbieCta: "Première visite ? Lire le guide d'arrivée en 5 étapes",
    seeOpenTimes: "Voir les créneaux",
    viewPackage: "Voir le forfait",
    firstVisitLink: "Lire le guide d'arrivée",
    ritualHeading: "Circuit thermal spa à Banff",
    ritualLead: "Alternez chaleur sèche au cèdre, air alpin et tisane chaude à votre rythme.",
    chapters: [
      {
        title: "1. Poêle de sauna au bois",
        body: "Une chaleur sèche à 85 °C détend les épaules avant un massage aux pierres ou profond.",
        photo: SPA_PHOTOS.chapterStones,
      },
      {
        title: "2. Banc de sauna en cèdre",
        body: "Les bancs en cèdre rouge et la vapeur aux herbes dégagent la respiration par séances de quinze minutes.",
        photo: SPA_PHOTOS.chapterBench,
      },
      {
        title: "3. Air de Banff et tisane",
        body: "Sortez respirer l'air de la vallée Bow, enfilez un peignoir en coton et savourez la tisane au gingembre.",
        photo: SPA_PHOTOS.chapterValley,
      },
    ],
    closeHeading: "Réserver un soin spa",
    closeLead: "Ouvert tous les jours de 10 h à 20 h. Créneaux réels avec taxes canadiennes affichées d'avance.",
    ritualNav: "Circuit",
    creditsSummary: "Photographies via Wikimedia Commons",
    creditsDetail:
      "Boom Lake par Jakub Fryš (CC BY-SA 4.0) ; Banff par Ethan Sahagun (CC BY-SA 4.0) ; sauna par Ypsilon from Finland (CC0) ; coussin en lin par Nik Lanús (CC0) ; poêle à pierres par MattiPaavola (CC BY-SA 3.0) ; tabouret de sauna par MKFI (domaine public) ; vallée de la Bow par Khoshhat (CC BY-SA 4.0) ; jeté gris par Bekah Russom (CC0), via Wikimedia Commons.",
  },
  uk: {
    visitHeading: "Завітайте до спа у Банфі",
    directions: "Прокласти маршрут",
    hoursHeading: "Години роботи",
    monFri: "Понеділок – п'ятниця",
    satSun: "Субота та неділя",
    hoursValue: "10:00 – 20:00",
    arrivalLabel: "Прибуття",
    arrivalValue: "За 15 хвилин до початку сеансу",
    parkingLabel: "Паркінг",
    parkingValue: "Безкоштовний майданчик біля рецепції",
    treatmentsHeading: "Спа-процедури та пакети",
    treatmentsLead: "Реальні вільні слоти фахівців у CAD. Провінційний податок видно до оплати.",
    allTreatments: "Усі процедури",
    groupOne: "Масажі та ритуали",
    groupTwo: "Глибокий масаж і ритуали",
    nextSlotPrefix: "Найближчий вільний слот:",
    newbieCta: "Вперше у нас? Прочитайте гід прибуття з 5 кроків",
    seeOpenTimes: "Дивитися вільний час",
    viewPackage: "Детальніше про пакет",
    firstVisitLink: "Гід для першого візиту",
    ritualHeading: "Термальний спа-цикл у Банфі",
    ritualLead: "Чергуйте сухе кедрове тепло, гірське повітря та теплий чай у власному ритмі.",
    chapters: [
      {
        title: "1. Піч сауни на дровах",
        body: "Сухе тепло 85 °C розслаблює напружені м'язи перед масажем гарячим камінням або глибоким масажем.",
        photo: SPA_PHOTOS.chapterStones,
      },
      {
        title: "2. Кедрова лава сауни",
        body: "Лави з червоного кедра та трав'яна пара розкривають дихання сеансами по п'ятнадцять хвилин.",
        photo: SPA_PHOTOS.chapterBench,
      },
      {
        title: "3. Гірське повітря Банфа і чай",
        body: "Вийдіть на гірське повітря долини Боу, одягніть бавовняний халат і поновіть сили імбирним чаєм.",
        photo: SPA_PHOTOS.chapterValley,
      },
    ],
    closeHeading: "Забронювати спа-сеанс",
    closeLead: "Щодня з 10:00 до 20:00. Реальний розклад майстрів із прозорими канадськими податками.",
    ritualNav: "Ритуал",
    creditsSummary: "Фотографії через Wikimedia Commons",
    creditsDetail:
      "Boom Lake — Jakub Fryš (CC BY-SA 4.0); Banff — Ethan Sahagun (CC BY-SA 4.0); сауна — Ypsilon from Finland (CC0); лляна подушка — Nik Lanús (CC0); піч сауни — MattiPaavola (CC BY-SA 3.0); кедровий стілець — MKFI (суспільне надбання); Bow Valley — Khoshhat (CC BY-SA 4.0); сірий плед — Bekah Russom (CC0), Wikimedia Commons.",
  },
} as const;

const MAP_URL = "https://www.openstreetmap.org/search?query=Banff+Avenue+Banff";

function ArrowIcon() {
  return (
    <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
      <path className="m-arrow__stem" d="M1 6h8" />
      <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  );
}

function packageHeading(slug: string, dbTitle: string, locale: Locale): string {
  if (locale !== "en") return dbTitle;
  if (slug.includes("duo")) return `${dbTitle} spa massage`;
  return `${dbTitle} spa circuit`;
}

function shortSummary(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  const firstSentence = text.split(/(?<=[.!?])\s+/)[0] ?? text;
  if (firstSentence.length <= maxChars + 28) return firstSentence;
  const cut = text.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(" ");
  const trimmed = (lastSpace > 35 ? cut.slice(0, lastSpace) : cut)
    .replace(/\b(and|a|an|the|with|for|of|in|to|et|de|du|des|і|та|з|для)$/i, "")
    .replace(/[.,;:\s]+$/, "");
  return `${trimmed}.`;
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (raw === "fr" || raw === "uk" ? raw : "en") as Locale;
  const base = `/${locale}`;
  const copy = COPY[locale];

  const [allServices, packages, user, nextSlot] = await Promise.all([
    prisma.service.findMany({
      where: { category: { not: "package" } },
      orderBy: { basePrice: "asc" },
    }),
    prisma.package.findMany({ orderBy: { price: "asc" }, take: 2 }),
    getCurrentUser(),
    prisma.slot.findFirst({
      where: { isBooked: false, startTime: { gte: new Date() } },
      include: { service: true, therapist: true },
      orderBy: { startTime: "asc" },
    }),
  ]);

  const isNewbie = !!user && user.totalBookingsCount === 0;
  const featured = allServices.slice(0, 6);

  return (
    <>
      <main id="top">
        {/* Screen 1: Place Hero (Recipe 3 — full-bleed photo above, h1 + sub-line + 1 primary button below) */}
        <section className="hero hero--place" data-enter="" aria-labelledby="hero-h">
          <picture className="hero__bg" data-phone-fill="">
            <source media="(max-width: 639px)" srcSet={`${SPA_PHOTOS.hero.phoneSrc} 780w`} sizes="100vw" />
            <img
              src={SPA_PHOTOS.hero.src}
              srcSet={SPA_PHOTOS.hero.srcSet}
              sizes="100vw"
              width={SPA_PHOTOS.hero.width}
              height={SPA_PHOTOS.hero.height}
              alt={SPA_PHOTOS.hero.alt[locale]}
              style={{ ["--ly-pos" as string]: SPA_PHOTOS.hero.pos }}
              fetchPriority="high"
              decoding="async"
              data-source={SPA_PHOTOS.hero.dataSource}
              data-subject={SPA_PHOTOS.hero.dataSubject}
            />
          </picture>
          <div className="wrap">
            <div className="hero-text">
              <div className="hero__text">
                <h1 id="hero-h">{t(locale, "home.hero.title")}</h1>
                <p className="hero__lead">{t(locale, "home.hero.subtitle")}</p>
                <div className="btn-row">
                  <a className="btn btn--primary" href={`${base}/services`}>
                    {t(locale, "home.hero.cta")}
                    <ArrowIcon />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Screen 2: Visit + Address display-type moment */}
        <section className="section" id="visit" data-place="visit" aria-labelledby="visit-h">
          <div className="wrap">
            <div className="section-head section-head--row">
              <div>
                <h2 id="visit-h">{copy.visitHeading}</h2>
                <p className="type-moment">
                  <a href={MAP_URL}>Banff Avenue, Banff</a>
                </p>
              </div>
              <a className="link" href={MAP_URL}>
                {copy.directions}
              </a>
            </div>
            <div className="grid grid--top fill">
              <div className="visit visit--card span-6">
                <div className="visit__cols">
                  <div className="visit__col stack-4">
                    <address className="visit__address">
                      Banff Avenue
                      <br />
                      Banff, Alberta
                    </address>
                  </div>
                  <div className="visit__col">
                    <dl className="hours" data-tz="America/Edmonton" data-assumed="">
                      <dt data-days="mon-fri">{copy.monFri}</dt>
                      <dd>{copy.hoursValue}</dd>
                      <dt data-days="sat,sun">{copy.satSun}</dt>
                      <dd>{copy.hoursValue}</dd>
                    </dl>
                  </div>
                </div>
                <ul className="visit__rows">
                  <li>
                    <span>{copy.arrivalLabel}</span>
                    <span>{copy.arrivalValue}</span>
                  </li>
                  <li>
                    <span>{copy.parkingLabel}</span>
                    <span>{copy.parkingValue}</span>
                  </li>
                </ul>
              </div>
              <figure
                className="pl-photo pl-photo--end span-6 start-7"
                style={{ ["--pl-r" as string]: 1.3333 }}
              >
                <img
                  src={SPA_PHOTOS.visit.src}
                  srcSet={SPA_PHOTOS.visit.srcSet}
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  width={SPA_PHOTOS.visit.width}
                  height={SPA_PHOTOS.visit.height}
                  alt={SPA_PHOTOS.visit.alt[locale]}
                  loading="lazy"
                  decoding="async"
                  data-source={SPA_PHOTOS.visit.dataSource}
                  data-subject={SPA_PHOTOS.visit.dataSubject}
                />
              </figure>
            </div>
          </div>
        </section>

        {/* Screen 3: The Offer — 3 equal span-4 columns (treatments menu + two thermal package tiles) */}
        <section className="section ground-surface" id="treatments" aria-labelledby="treatments-h">
          <div className="wrap">
            <div className="section-head section-head--row">
              <div>
                <h2 id="treatments-h">{copy.treatmentsHeading}</h2>
                <p>{copy.treatmentsLead}</p>
              </div>
              <a className="link" href={`${base}/services`}>
                {copy.allTreatments}
              </a>
            </div>

            <div className="grid offer-grid">
              <div className="span-4 offer-col">
                <p className="t-label offer-group__label">{copy.groupOne}</p>
                <ul className="rows">
                  {featured.map((s) => (
                    <li key={s.id}>
                      <Link className="rows__name" href={`${base}/services/${s.slug}`}>
                        {tri(s.nameEn, s.nameFr, s.nameUk, locale)}
                        <small>
                          {s.durationMin} {t(locale, "common.min")}
                        </small>
                      </Link>
                      <span className="rows__value">{cad(s.basePrice)}</span>
                    </li>
                  ))}
                </ul>
                <p className="offer-col__foot">
                  {isNewbie ? (
                    <a className="link" href={`${base}/services/smudge-ceremony#guest-guide`}>
                      {copy.newbieCta}
                    </a>
                  ) : nextSlot ? (
                    <>
                      {copy.nextSlotPrefix}{" "}
                      <a className="link" href={`${base}/book/${nextSlot.id}`}>
                        {formatTime(nextSlot.startTime)} ·{" "}
                        {tri(nextSlot.service.nameEn, nextSlot.service.nameFr, nextSlot.service.nameUk, locale)}
                      </a>
                    </>
                  ) : (
                    <a className="link" href={`${base}/services/smudge-ceremony`}>
                      {copy.firstVisitLink}
                    </a>
                  )}
                </p>
              </div>

              {packages.map((p) => {
                const photo = packagePhoto(p.slug);
                const dbTitle = tri(p.titleEn, p.titleFr, p.titleUk, locale);
                const heading = packageHeading(p.slug, dbTitle, locale);
                const desc = shortSummary(tri(p.descriptionEn, p.descriptionFr, p.descriptionUk, locale), 70);
                const hiSrcSet = `/assets/img/photo-${photo.id}-960.webp 960w, /assets/img/photo-${photo.id}.webp 1280w`;
                return (
                  <a key={p.id} className="tile span-4" href={`${base}/packages/${p.slug}`}>
                    <div className="tile__media">
                      <img
                        src={photo.src}
                        srcSet={hiSrcSet}
                        sizes="(max-width: 639px) 100vw, 40vw"
                        width={photo.width}
                        height={photo.height}
                        alt={photo.alt[locale]}
                        style={photo.pos ? { objectPosition: photo.pos } : undefined}
                        loading="lazy"
                        decoding="async"
                        data-source={photo.dataSource}
                        data-subject={photo.dataSubject}
                      />
                    </div>
                    <div className="tile__head">
                      <h3>{heading}</h3>
                      <span className="tile__price">{cad(p.price)}</span>
                    </div>
                    <p className="tile__facts">
                      {p.durationMin} {t(locale, "common.min")} · CAD
                    </p>
                    <p>{desc}</p>
                    <span className="link tile__cta">{copy.viewPackage}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Dealt Moment: photo-chapters (NO --h; moment.js sizes to 3H live) */}
        <section className="section" id="ritual" data-moment="photo-chapters" aria-labelledby="ritual-h">
          <div className="wrap mo-ph">
            <div className="mo-ph__head">
              <h2 id="ritual-h">{copy.ritualHeading}</h2>
              <p>{copy.ritualLead}</p>
            </div>
            <ol className="mo-ph__list">
              {copy.chapters.map((ch) => (
                <li key={ch.title} className="mo-ph__ch">
                  <figure className="mo-ph__pic">
                    <img
                      src={ch.photo.src}
                      width={ch.photo.width}
                      height={ch.photo.height}
                      alt={ch.photo.alt[locale]}
                      loading="lazy"
                      decoding="async"
                      data-source={ch.photo.dataSource}
                      data-subject={ch.photo.dataSubject}
                    />
                  </figure>
                  <h3>{ch.title}</h3>
                  <p>{ch.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      {/* Final Screen: close-photo + footer-visit in one screen */}
      <footer className="footer closing footer--visit ground-surface" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--photo">
            <div className="section-head--split">
              <div>
                <h2 id="close-h">{copy.closeHeading}</h2>
                <p className="t-lead">{copy.closeLead}</p>
              </div>
              <a className="btn btn--primary" href={`${base}/services`}>
                {t(locale, "home.hero.cta")}
                <ArrowIcon />
              </a>
            </div>
            <div className="close__media">
              <img
                src={SPA_PHOTOS.closing.src}
                srcSet={SPA_PHOTOS.closing.srcSet}
                sizes="100vw"
                width={SPA_PHOTOS.closing.width}
                height={SPA_PHOTOS.closing.height}
                alt={SPA_PHOTOS.closing.alt[locale]}
                style={{ ["--pos" as string]: SPA_PHOTOS.closing.pos }}
                loading="lazy"
                decoding="async"
                data-source={SPA_PHOTOS.closing.dataSource}
                data-subject={SPA_PHOTOS.closing.dataSubject}
              />
            </div>
          </div>

          <div className="closing__links">
            <div className="grid">
              <div className="span-6 stack-4">
                <address className="footer__address">Banff Avenue, Banff</address>
                <p style={{ marginTop: "var(--s-3)" }}>
                  <a className="link" href={MAP_URL}>
                    {copy.directions}
                  </a>
                </p>
              </div>
              <div className="span-6 start-7 stack-4">
                <h3>{copy.hoursHeading}</h3>
                <dl className="hours" data-tz="America/Edmonton" data-assumed="">
                  <dt data-days="mon-fri">{copy.monFri}</dt>
                  <dd>{copy.hoursValue}</dd>
                  <dt data-days="sat,sun">{copy.satSun}</dt>
                  <dd>{copy.hoursValue}</dd>
                </dl>
              </div>
            </div>

            <div className="footer__nav">
              <a href="#treatments">{t(locale, "nav.treatments")}</a>
              <a href="#ritual">{copy.ritualNav}</a>
              <a href="#visit">{t(locale, "nav.visit")}</a>
              <a href={`${base}/bookings`}>{t(locale, "nav.bookings")}</a>
              <a href="/login">{t(locale, "nav.signIn")}</a>
              <a href={`${base}/admin`}>{t(locale, "nav.admin")}</a>
            </div>

            <div className="footer__legal">
              <span>&copy; 2026 Rocky Mountain Serenity</span>
              <details className="credits">
                <summary>{copy.creditsSummary}</summary>
                <p>{copy.creditsDetail}</p>
              </details>
            </div>
          </div>
        </div>
      </footer>

      {/* Phone action bar (direct child of body per system.css) */}
      <nav className="actionbar" aria-label="Quick actions">
        <a className="btn btn--primary" href={`${base}/services`}>
          {t(locale, "home.hero.cta")}
        </a>
      </nav>
    </>
  );
}
