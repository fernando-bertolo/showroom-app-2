"use client";

import * as React from "react";

import type { ShowroomTemplate } from "@/types/vehicle";

const TemplateContext = React.createContext<ShowroomTemplate>("PADRAO");

export function TemplateProvider({
  template,
  children,
}: {
  template: ShowroomTemplate;
  children: React.ReactNode;
}) {
  return <TemplateContext value={template}>{children}</TemplateContext>;
}

/** Modelo em vigor da vitrine. Fora do provider = PADRAO. */
export function useTemplate(): ShowroomTemplate {
  return React.useContext(TemplateContext);
}
