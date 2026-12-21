import { describe, expect, it } from "vitest";

import {
  PREVIEW_TEMPLATE_HEADER,
  TEMPLATES,
  isDarkTemplate,
  parseTemplateParam,
  resolveTemplate,
  templateThemeAttr,
} from "./template";

describe("parseTemplateParam", () => {
  it("aceita os 5 modelos, em minúsculo ou maiúsculo", () => {
    expect(TEMPLATES).toEqual(["PADRAO", "MODERNO", "PREMIUM", "CLARO", "IMPACTO"]);
    expect(parseTemplateParam("premium")).toBe("PREMIUM");
    expect(parseTemplateParam("PREMIUM")).toBe("PREMIUM");
    expect(parseTemplateParam(" Claro ")).toBe("CLARO");
    expect(parseTemplateParam("moderno")).toBe("MODERNO");
    expect(parseTemplateParam("Impacto")).toBe("IMPACTO");
  });
  it("modelos que saíram e valores inválidos viram null", () => {
    for (const old of ["NOITE", "GALERIA", "LOJA", "noite"]) {
      expect(parseTemplateParam(old)).toBeNull();
    }
    expect(parseTemplateParam("xyz")).toBeNull();
    expect(parseTemplateParam("")).toBeNull();
    expect(parseTemplateParam(null)).toBeNull();
    expect(parseTemplateParam(undefined)).toBeNull();
  });
});

describe("resolveTemplate", () => {
  it("usa o salvo", () => {
    expect(resolveTemplate("CLARO", null)).toBe("CLARO");
  });
  it("preview válido vence o salvo", () => {
    expect(resolveTemplate("CLARO", "IMPACTO")).toBe("IMPACTO");
  });
  it("preview de modelo que saiu cai no salvo", () => {
    expect(resolveTemplate("MODERNO", "NOITE")).toBe("MODERNO");
  });
  it("cai para PADRAO (inclusive salvo de um modelo que saiu)", () => {
    expect(resolveTemplate("GALERIA", null)).toBe("PADRAO");
    expect(resolveTemplate(undefined, "zzz")).toBe("PADRAO");
    expect(resolveTemplate("ABC", null)).toBe("PADRAO");
    expect(resolveTemplate(null, null)).toBe("PADRAO");
  });
});

describe("isDarkTemplate", () => {
  it("só o Premium é escuro", () => {
    expect(TEMPLATES.filter(isDarkTemplate)).toEqual(["PREMIUM"]);
  });
});

describe("templateThemeAttr", () => {
  it("Padrão sem tema; os outros com o id em minúsculo", () => {
    expect(templateThemeAttr("PADRAO")).toBeUndefined();
    expect(templateThemeAttr("MODERNO")).toBe("moderno");
    expect(templateThemeAttr("PREMIUM")).toBe("premium");
    expect(templateThemeAttr("CLARO")).toBe("claro");
    expect(templateThemeAttr("IMPACTO")).toBe("impacto");
  });
});

it("nome do cabeçalho de preview", () => {
  expect(PREVIEW_TEMPLATE_HEADER).toBe("x-preview-template");
});
