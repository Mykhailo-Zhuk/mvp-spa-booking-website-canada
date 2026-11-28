import Link from "next/link";
import { notFound } from "next/navigation";
import InclusionsGrid from "@/components/inclusions-grid";
import InnerFooter from "@/components/inner-footer";
import { prisma } from "@/lib/prisma";
import { t, tri, type Locale } from "@/lib/i18n";
import { cad, formatDate, formatTime } from "@/lib/format";
import { packagePhoto } from "@/lib/photos";

export const dynamic = "force-dynamic";

export default async function PackagePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  const base = `/${locale}`;

  const pkg = await prisma.package.findUnique({
    where: { slug },
    include: { inclusions: true },
  });
  if (!pkg) notFound();

  const pkgService = await prisma.service.findUnique({ where: { slug: `pkg-${pkg.slug}` } });
  const firstSlot = pkgService
    ? await prisma.slot.findFirst({
        where: { serviceId: pkgService.id, isBooked: false, startTime: { gte: new Date() } },
        include: { therapist: true },
        orderBy: { startTime: "asc" },
      })
    : null;

  const title = tri(pkg.titleEn, pkg.titleFr, pkg.titleUk, locale);
  const description = tri(pkg.descriptionEn, pkg.descriptionFr, pkg.descriptionUk, locale);
  const photo = packagePhoto(pkg.slug);
  const inclusions = pkg.inclusions.map((i) => ({
    id: i.id,
    icon: i.icon,
    name: tri(i.itemNameEn, i.itemNameFr, i.itemNameUk, locale),
    tooltip: i.tooltip,
  }));

  const highlighted = inclusions
    .filter((i) => ["👘", "🚗", "🍵"].includes(i.icon))
    .map((i) => i.name)
    .join(" · ");

  return (
    <>
      <main id="top" className="inner-main">
        <div className="inner-wrap spa-stack">
          <div>
            <Link href={base} className="spa-back">
              <span aria-hidden="true">←</span>
              <span>{t(locale, "common.back")}</span>
            </Link>
          </div>

          <div className="spa-split spa-split--even">
            <div className="spa-surface spa-stack-sm">
              <p className="t-label muted">
                Banff, Alberta · {pkg.durationMin} {t(locale, "common.min")}
              </p>
              <h1>{title}</h1>
              <p className="t-lead">{description}</p>
              {locale === "fr" && (
                <p className="t-small muted">Traduction approuvée par le spa — pas de traduction automatique.</p>
              )}
              <div style={{ paddingTop: "var(--s-4)", borderTop: "1px solid var(--line)" }}>
                <div className="spa-kv">
                  <span className="spa-kv__k">{t(locale, "price.base")}</span>
                  <span className="spa-kv__v">{cad(pkg.price)} CAD</span>
                </div>
                <div className="spa-kv">
                  <span className="spa-kv__k">{t(locale, "book.duration")}</span>
                  <span className="spa-kv__v">
                    {pkg.durationMin} {t(locale, "common.min")}
                  </span>
                </div>
              </div>
              {firstSlot ? (
                <Link href={`${base}/book/${firstSlot.id}`} className="spa-btn spa-btn--full">
                  {t(locale, "common.book")} · {cad(pkg.price)} — {formatDate(firstSlot.startTime, locale)},{" "}
                  {formatTime(firstSlot.startTime)}
                </Link>
              ) : (
                <p className="t-small muted">{t(locale, "catalog.noSlots")}</p>
              )}
            </div>

            <div className="spa-hero-frame">
              <img
                src={photo.src}
                srcSet={photo.srcSet}
                sizes="(max-width: 959px) 100vw, 50vw"
                width={photo.width}
                height={photo.height}
                alt={photo.alt[locale]}
                style={photo.pos ? { objectPosition: photo.pos } : undefined}
                data-source={photo.dataSource}
                data-subject={photo.dataSubject}
              />
            </div>
          </div>

          <InclusionsGrid items={inclusions} locale={locale} />

          {highlighted && (
            <div className="spa-alert">
              <strong>{t(locale, "pkg.ecoGreen")}</strong>
              {highlighted}
            </div>
          )}

          <div className="spa-box">
            <span style={{ fontWeight: 500 }}>{t(locale, "common.notIncluded")}: </span>
            <span className="muted">{t(locale, "pkg.notIncludedNote")}</span>
          </div>

          {firstSlot && (
            <div>
              <Link href={`${base}/book/${firstSlot.id}`} className="spa-btn spa-btn--full">
                {t(locale, "common.book")} · {cad(pkg.price)} — {formatDate(firstSlot.startTime, locale)},{" "}
                {formatTime(firstSlot.startTime)}
              </Link>
            </div>
          )}
        </div>
      </main>
      <InnerFooter locale={locale} base={base} />
    </>
  );
}
