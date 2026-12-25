import { cache } from "react";
import { prisma } from "./db";
import { ALL_FIELDS } from "./settings-schema";

export type Row = Record<string, string>;

export type SiteSettings = {
  [key: string]: string | boolean | Row[] | string[];
};

/** Serialise a setting value for storage. */
export function encodeSetting(v: unknown): string {
  return typeof v === "string" ? v : JSON.stringify(v);
}

function decode(field: (typeof ALL_FIELDS)[number], raw: string | undefined) {
  if (raw === undefined) return field.default;
  if (field.type === "list") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : field.default;
    } catch {
      return field.default;
    }
  }
  if (field.type === "boolean") return raw === "true";
  return raw;
}

/** All settings merged with their defaults, read fresh from the database. */
export async function loadSettings() {
  let rows: { key: string; value: string }[] = [];
  try {
    rows = await prisma.setting.findMany();
  } catch (e) {
    console.error("Could not read settings, using defaults", e);
  }
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const out: SiteSettings = {};
  for (const f of ALL_FIELDS) out[f.key] = decode(f, map.get(f.key)) as SiteSettings[string];
  return new Settings(out);
}

/** All settings merged with their defaults. Cached per request. */
export const getSettings = cache(loadSettings);

/** Small typed wrapper so pages can read values without casting everywhere. */
export class Settings {
  constructor(public raw: SiteSettings) {}
  s(key: string): string {
    const v = this.raw[key];
    return typeof v === "string" ? v : "";
  }
  b(key: string): boolean {
    return this.raw[key] === true;
  }
  rows(key: string): Row[] {
    const v = this.raw[key];
    return Array.isArray(v) ? (v as unknown[]).filter((x): x is Row => typeof x === "object" && x !== null) : [];
  }
  list(key: string): string[] {
    const v = this.raw[key];
    if (!Array.isArray(v)) return [];
    return (v as unknown[]).map((x) => (typeof x === "string" ? x : typeof x === "object" && x && "value" in x ? String((x as Row).value) : "")).filter(Boolean);
  }
}
