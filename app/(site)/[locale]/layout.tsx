import { redirect } from "next/navigation";
import Header from "@/components/header";
import { getCurrentUser } from "@/lib/auth";
import { LOCALES, type Locale } from "@/lib/i18n";

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!LOCALES.includes(raw as Locale)) redirect("/en");

  const locale = raw as Locale;
  const base = `/${locale}`;
  const user = await getCurrentUser();

  return (
    <>
      <Header user={user} locale={locale} base={base} />
      {children}
    </>
  );
}
