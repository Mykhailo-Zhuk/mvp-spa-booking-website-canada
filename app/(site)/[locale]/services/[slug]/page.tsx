import Link from "next/link";
import { notFound } from "next/navigation";
import GuestGuide from "@/components/guest-guide";
import FaqAccordion from "@/components/faq-accordion";
import NewbieBadge from "@/components/newbie-badge";
import InnerFooter from "@/components/inner-footer";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { t, tri, type Locale } from "@/lib/i18n";
import { cad } from "@/lib/format";
import { servicePhoto } from "@/lib/photos";

export const dynamic = "force-dynamic";

export default async function ServicePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  const base = `/${locale}`;

  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service) notFound();

  const user = await getCurrentUser();
  const isNewbie = !!user && user.totalBookingsCount === 0;
  const name = tri(service.nameEn, service.nameFr, service.nameUk, locale);
  const desc = tri(service.descriptionEn, service.descriptionFr, service.descriptionUk, locale);
  const photo = servicePhoto(service.slug);

  return (
    <>
      <main id="top" className="inner-main">
        <div className="inner-wrap spa-stack">
          <div>
            <Link href={`${base}/services`} className="spa-back">
              <span aria-hidden="true">←</span>
              <span>{t(locale, "common.back")}</span>
            </Link>
          </div>

          <div className="spa-split spa-split--even">
            <div className="spa-surface spa-stack-sm">
              <p className="t-label muted" style={{ textTransform: "capitalize" }}>
                {service.category} · {service.durationMin} {t(locale, "common.min")}
              </p>
              <h1>{name}</h1>
              <p className="t-lead">{desc}</p>
              <div style={{ paddingTop: "var(--s-4)", borderTop: "1px solid var(--line)" }}>
                <div className="spa-kv">
                  <span className="spa-kv__k">{t(locale, "price.base")}</span>
                  <span className="spa-kv__v">{cad(service.basePrice)} CAD</span>
                </div>
                <div className="spa-kv">
                  <span className="spa-kv__k">{t(locale, "book.duration")}</span>
                  <span className="spa-kv__v">
                    {service.durationMin} {t(locale, "common.min")}
                  </span>
                </div>
              </div>
              <div style={{ paddingTop: "var(--s-3)" }}>
                <Link href={`${base}/services?service=${service.id}`} className="spa-btn spa-btn--full">
                  {t(locale, "common.book")} {name}
                </Link>
              </div>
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

          {isNewbie ? (
            <NewbieBadge locale={locale} />
          ) : (
            user && (
              <div className="spa-alert">
                {t(locale, "guide.welcomeBack")} {user.name.split(" ")[0]}
              </div>
            )
          )}

          <div id="guest-guide" style={{ scrollMarginTop: "calc(var(--nav) + 24px)" }}>
            <GuestGuide serviceId={service.id} locale={locale} />
          </div>

          <FaqAccordion serviceId={service.id} locale={locale} />

          <div>
            <Link href={`${base}/services?service=${service.id}`} className="spa-btn spa-btn--full">
              {t(locale, "common.book")} {name}
            </Link>
          </div>
        </div>
      </main>
      <InnerFooter locale={locale} base={base} />
    </>
  );
}
