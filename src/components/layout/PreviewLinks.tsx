"use client";

import { useEffect } from "react";

import { useRouter } from "next/navigation";

import { withPreviewParam } from "@/lib/previewLink";

/**
 * Só é montado durante a prévia de um modelo (?modelo=). Faz os links internos
 * e os formulários GET do site levarem o mesmo modelo, para a prévia valer em
 * toda a navegação. Sem cookie: o modelo viaja na URL.
 */
export function PreviewLinks({ modelo }: { modelo: string }) {
  const router = useRouter();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.hasAttribute("download")) return;
      const target = anchor.getAttribute("target");
      if (target && target !== "_self") return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      const next = withPreviewParam(href, modelo);
      if (next === href) return;
      e.preventDefault();
      e.stopPropagation();
      router.push(next);
    }

    function onSubmit(e: SubmitEvent) {
      const form = e.target as HTMLFormElement | null;
      if (!form || form.method.toLowerCase() !== "get") return;
      const action = form.getAttribute("action");
      if (!action || withPreviewParam(action, modelo) === action) return;
      if (form.elements.namedItem("modelo")) return;
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = "modelo";
      input.value = modelo;
      form.appendChild(input);
    }

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, [modelo, router]);

  return null;
}
