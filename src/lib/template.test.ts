import { describe, expect, it } from "vitest";

import {
  PREVIEW_TEMPLATE_HEADER,
  isDarkTemplate,
  parseTemplateParam,
  resolveTemplate,
} from "./template";

describe("parseTemplateParam", () => {
  it("aceita minúsculo e maiúsculo", () => {
    expect(parseTemplateParam("noite")).toBe("NOITE");
    expect(parseTemplateParam("NOITE")).toBe("NOITE");
    expect(parseTemplateParam("Galeria")).toBe("GALERIA");
  });
  it("inválido vira null", () => {
    expect(parseTemplateParam("xyz")).toBeNull();
    expect(parseTemplateParam("")).toBeNull();
    expect(parseTemplateParam(null)).toBeNull();
    expect(parseTemplateParam(undefined)).toBeNull();
  });
});

describe("resolveTemplate", () => {
  it("usa o salvo", () => {
    expect(resolveTemplate("GALERIA", null)).toBe("GALERIA");
  });
  it("preview válido vence o salvo", () => {
    expect(resolveTemplate("GALERIA", "LOJA")).toBe("LOJA");
  });
  it("cai para PADRAO", () => {
    expect(resolveTemplate(undefined, "zzz")).toBe("PADRAO");
    expect(resolveTemplate("ABC", null)).toBe("PADRAO");
    expect(resolveTemplate(null, null)).toBe("PADRAO");
  });
});

describe("isDarkTemplate", () => {
  it("só o Noite é escuro", () => {
    expect(isDarkTemplate("NOITE")).toBe(true);
    expect(isDarkTemplate("PADRAO")).toBe(false);
    expect(isDarkTemplate("GALERIA")).toBe(false);
    expect(isDarkTemplate("LOJA")).toBe(false);
  });
});

it("nome do cabeçalho de preview", () => {
  expect(PREVIEW_TEMPLATE_HEADER).toBe("x-preview-template");
});
