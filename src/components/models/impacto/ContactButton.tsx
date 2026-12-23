"use client";

import { useContact } from "@/stores/contact";

/** Botão que abre o contato da loja (a página inicial é renderizada no servidor). */
export function ContactButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const { openContact } = useContact();
  return (
    <button type="button" onClick={() => openContact()} className={className}>
      {children}
    </button>
  );
}
