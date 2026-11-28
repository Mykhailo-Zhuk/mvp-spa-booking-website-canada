"use client";

import { useRouter } from "next/navigation";
import { t, type Locale } from "@/lib/i18n";

export default function SignOutButton({ locale }: { locale: Locale }) {
  const router = useRouter();
  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };
  return (
    <button type="button" onClick={signOut} className="spa-btn spa-btn--outline spa-btn--full">
      {t(locale, "nav.signOut")}
    </button>
  );
}
