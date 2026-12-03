import { describe, expect, it } from "vitest";
import { readingProgress, spoilerMarkerLabel } from "./reading";

describe("readingProgress", () => {
  it("calcula o percentual arredondado", () => {
    expect(readingProgress(145, 262)).toEqual({ percent: 55, current: 145, total: 262 });
  });

  it("limita a página atual ao total", () => {
    expect(readingProgress(300, 262)).toEqual({ percent: 100, current: 262, total: 262 });
  });

  it("não aceita página negativa", () => {
    expect(readingProgress(-3, 262).current).toBe(0);
  });

  it("trata total zero como desconhecido", () => {
    expect(readingProgress(10, 0)).toEqual({ percent: 0, current: 10, total: null });
  });

  it("trata total nulo como desconhecido", () => {
    expect(readingProgress(10, null).total).toBeNull();
  });
});

describe("spoilerMarkerLabel", () => {
  it("usa a página quando existe", () => {
    expect(spoilerMarkerLabel({ page: 180 })).toBe("Página 180 em diante");
  });

  it("usa o capítulo quando não há página", () => {
    expect(spoilerMarkerLabel({ chapter: 8 })).toBe("Capítulo 8 em diante");
  });

  it("prefere a página quando há os dois", () => {
    expect(spoilerMarkerLabel({ page: 180, chapter: 8 })).toBe("Página 180 em diante");
  });

  it("cai no rótulo genérico sem marcador", () => {
    expect(spoilerMarkerLabel({})).toBe("Contém spoiler");
  });
});
