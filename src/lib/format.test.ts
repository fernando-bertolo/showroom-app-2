import { describe, expect, it } from "vitest";

import { externalUrl } from "./format";

describe("externalUrl", () => {
  it("põe https:// no link salvo sem esquema", () => {
    expect(externalUrl("instagram.com/loja")).toBe("https://instagram.com/loja");
    expect(externalUrl("  www.facebook.com/loja ")).toBe("https://www.facebook.com/loja");
  });

  it("mantém http(s)", () => {
    expect(externalUrl("https://instagram.com/loja")).toBe("https://instagram.com/loja");
    expect(externalUrl("http://facebook.com/loja")).toBe("http://facebook.com/loja");
  });

  it("recusa outros esquemas e vazio", () => {
    expect(externalUrl("javascript:alert(1)")).toBeNull();
    expect(externalUrl("data:text/html,x")).toBeNull();
    expect(externalUrl("")).toBeNull();
    expect(externalUrl("   ")).toBeNull();
    expect(externalUrl(null)).toBeNull();
    expect(externalUrl(undefined)).toBeNull();
  });
});
