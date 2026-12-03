import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

/**
 * Garante que a identidade Marginália não regrida: nenhum token da identidade
 * antiga, nenhuma fonte mono e nenhuma cor hex solta em componentes.
 * Spec: docs/superpowers/specs/2026-12-03-identidade-marginalia-design.md §4.2
 */
const FORBIDDEN =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke|divide|outline|decoration|placeholder)-(?:background|surface(?:-subtle)?|foreground|accent(?:-soft)?|sage(?:-soft)?|border-warm|ink-muted)\b|\bfont-mono\b|#[0-9a-fA-F]{6}\b|\b(?:bg|text|border|ring|from|to|via|fill|stroke|divide|outline|decoration|placeholder)-(?:stone|gray|slate|zinc|neutral|rose|red|amber|yellow|emerald|green|blue|orange|indigo|sky|teal)-\d{2,3}\b|var\(--(?:accent|sage|foreground|surface|border-warm)/;

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return tsxFiles(full);
    return full.endsWith(".tsx") ? [full] : [];
  });
}

describe("tokens de design", () => {
  it("não usa tokens da identidade antiga, font-mono nem hex solto", () => {
    const root = path.resolve(__dirname);
    const offenders: string[] = [];

    for (const file of tsxFiles(root)) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, i) => {
          const match = line.match(FORBIDDEN);
          if (match) offenders.push(`${path.relative(root, file)}:${i + 1} → ${match[0]}`);
        });
    }

    expect(offenders, offenders.join("\n")).toEqual([]);
  });
});
