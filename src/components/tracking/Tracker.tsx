"use client";

import * as React from "react";

import { usePathname } from "next/navigation";

import {
  contactEventFor,
  ensureSession,
  sendDailyVisit,
  sendEvent,
} from "@/lib/tracking";

/**
 * Contagem de desempenho da vitrine: VISIT (uma por sessão e dia) e
 * cliques em WhatsApp/telefone. A lógica de decisão fica em `lib/tracking`.
 */
export function Tracker() {
  const pathname = usePathname();
  const pathnameRef = React.useRef(pathname);
  pathnameRef.current = pathname;

  React.useEffect(() => {
    ensureSession();
    sendDailyVisit();
  }, [pathname]);

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const anchor = target?.closest("a[href]");
      if (!anchor) return;
      const type = contactEventFor(
        anchor.getAttribute("href"),
        pathnameRef.current,
      );
      if (!type) return;
      const vehiclePublicId =
        anchor.closest<HTMLElement>("[data-vehicle-id]")?.dataset.vehicleId ||
        undefined;
      sendEvent(type, { vehiclePublicId });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
