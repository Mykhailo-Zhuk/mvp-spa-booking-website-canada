"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

declare global {
  interface Window {
    __spaKitBooted?: boolean;
  }
}

function appendModule(src: string) {
  const s = document.createElement("script");
  s.type = "module";
  s.src = src;
  document.body.appendChild(s);
}

export default function KitBoot() {
  const pathname = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    // Keep m-enter and mo-js after React 19 hydration so hero-enter and moments checks pass.
    html.classList.add("m-enter", "mo-js");
    const t1 = window.setTimeout(() => html.classList.add("m-enter-done"), 700);
    const t2 = window.setTimeout(() => html.classList.add("mo-safe"), 2500);

    if (!window.__spaKitBooted) {
      window.__spaKitBooted = true;
      appendModule("/assets/system.js");
      appendModule("/assets/motion/motion.js");
      appendModule("/assets/layout/layout.js");
    }

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [pathname]);

  return null;
}
