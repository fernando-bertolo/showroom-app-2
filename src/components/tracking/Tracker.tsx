"use client";

import * as React from "react";

import { usePathname } from "next/navigation";

import { contactEventFor, initSession, sendEvent } from "@/lib/tracking";

/**
 * Contagem de desempenho da vitrine: VISIT a cada troca de página e
 * cliques em WhatsApp/telefone. A lógica de decisão fica em `lib/tracking`.
 */
export function Tracker() {
  const pathname = usePathname();
  const pathnameRef = React.useRef(pathname);
  pathnameRef.current = pathname;
  const initialized = React.useRef(false);

  React.useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      const cleaned = initSession(window.location.search, document.referrer, window.location.host, {
        session: window.sessionStorage,
        local: window.localStorage,
      });
      if (cleaned !== window.location.search) {
        window.history.replaceState(
          window.history.state,
          "",
          `${window.location.pathname}${cleaned}${window.location.hash}`,
        );
      }
    }
    sendEvent("VISIT");
  }, [pathname]);

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const anchor = target?.closest("a[href]");
      if (!anchor) return;
      const type = contactEventFor(anchor.getAttribute("href"), pathnameRef.current);
      if (!type) return;
      const vehiclePublicId =
        anchor.closest<HTMLElement>("[data-vehicle-id]")?.dataset.vehicleId || undefined;
      sendEvent(type, { vehiclePublicId });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
