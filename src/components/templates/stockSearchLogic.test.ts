import { describe, expect, it } from "vitest";

import { facets } from "./fixtures";
import { emptyFields, modelsFor } from "./stockSearchLogic";

describe("modelsFor", () => {
  it("escolher a marca troca as opções de modelo", () => {
    expect(modelsFor(facets, "Fiat")).toEqual(["Argo", "Uno"]);
    expect(modelsFor(facets, "Honda")).toEqual(["Civic"]);
  });

  it("sem marca ou marca desconhecida lista todos os modelos, em ordem", () => {
    expect(modelsFor(facets, "")).toEqual(["Argo", "Civic", "Uno"]);
    expect(modelsFor(facets, "Xyz")).toEqual(["Argo", "Civic", "Uno"]);
  });

  it("sem facetas não há modelos", () => {
    expect(modelsFor(null, "Fiat")).toEqual([]);
  });
});

describe("emptyFields", () => {
  it("devolve só os campos vazios", () => {
    expect(emptyFields({ brand: "Fiat", model: "", minYear: "  " })).toEqual(["model", "minYear"]);
    expect(emptyFields({ brand: "Fiat", model: "Argo", minYear: "2020" })).toEqual([]);
  });
});
