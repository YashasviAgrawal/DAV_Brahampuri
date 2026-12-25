import "server-only";
import { prisma } from "./db";

/**
 * Private integration settings (AI provider keys, Cloudinary), edited in
 * Admin > Integrations and stored in the AppConfig table. Never sent to the browser.
 */
export type ConfigField = {
  key: string;
  label: string;
  secret?: boolean;
  default?: string;
  help?: string;
  options?: { value: string; label: string }[];
};

export const AI_PROVIDERS = [
  { value: "anthropic", label: "Anthropic (Claude)", keyField: "anthropicApiKey", modelField: "anthropicModel", keyUrl: "https://console.anthropic.com/settings/keys" },
  { value: "openai", label: "OpenAI (ChatGPT)", keyField: "openaiApiKey", modelField: "openaiModel", keyUrl: "https://platform.openai.com/api-keys" },
  { value: "gemini", label: "Google Gemini", keyField: "geminiApiKey", modelField: "geminiModel", keyUrl: "https://aistudio.google.com/apikey" },
] as const;

export type AiProvider = (typeof AI_PROVIDERS)[number]["value"];

export const CONFIG_SECTIONS: { id: string; title: string; description: string; fields: ConfigField[] }[] = [
  {
    id: "ai",
    title: "AI assistant provider",
    description: "Pick which AI company answers visitors' questions, and paste its API key and model name. You can switch at any time. Without a key, the assistant answers from your FAQs only.",
    fields: [
      {
        key: "aiProvider",
        label: "Active provider",
        default: "gemini",
        options: AI_PROVIDERS.map((p) => ({ value: p.value, label: p.label })),
      },
      { key: "anthropicApiKey", label: "Anthropic API key", secret: true },
      { key: "anthropicModel", label: "Anthropic model", default: "claude-opus-5-5", help: "For example claude-opus-5-5, or claude-haiku-5-5 for lower cost." },
      { key: "openaiApiKey", label: "OpenAI API key", secret: true },
      { key: "openaiModel", label: "OpenAI model", default: "gpt-6-luna", help: "Any chat model name from your OpenAI account, for example gpt-6-luna." },
      { key: "geminiApiKey", label: "Gemini API key", secret: true },
      { key: "geminiModel", label: "Gemini model", default: "gemini-3.5-flash-lite", help: "Any Gemini model name, for example gemini-3.5-flash-lite or gemini-3.8-flash." },
    ],
  },
  {
    id: "cloudinary",
    title: "Cloudinary image uploads",
    description: "Uploads from the admin panel go to your free Cloudinary account, so they work on any hosting. Find these three values on the Cloudinary dashboard. Once you save them, every image already on the website is moved to Cloudinary automatically and its links are updated. Without them, uploads are saved on the server's disk.",
    fields: [
      { key: "cloudinaryCloudName", label: "Cloud name" },
      { key: "cloudinaryApiKey", label: "API key" },
      { key: "cloudinaryApiSecret", label: "API secret", secret: true },
      { key: "cloudinaryFolder", label: "Folder", default: "dav-school", help: "Uploads are kept in this folder in your Cloudinary media library." },
    ],
  },
];

export const CONFIG_FIELDS = CONFIG_SECTIONS.flatMap((s) => s.fields);

export async function getConfig(): Promise<Record<string, string>> {
  let rows: { key: string; value: string }[] = [];
  try {
    rows = await prisma.appConfig.findMany();
  } catch (e) {
    console.error("Could not read integration settings", e);
  }
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries(CONFIG_FIELDS.map((f) => [f.key, map.get(f.key) ?? f.default ?? ""]));
}

export function maskSecret(v: string) {
  if (!v) return "";
  return v.length <= 8 ? "••••" : `${v.slice(0, 4)}••••${v.slice(-4)}`;
}

export function activeAi(cfg: Record<string, string>) {
  const p = AI_PROVIDERS.find((x) => x.value === cfg.aiProvider) ?? AI_PROVIDERS[0];
  const fieldDefault = CONFIG_FIELDS.find((f) => f.key === p.modelField)?.default ?? "";
  let apiKey = cfg[p.keyField]?.trim() ?? "";
  let model = cfg[p.modelField]?.trim() || fieldDefault;
  // Older installs set Gemini through GEMINI_API_KEY / GEMINI_MODEL. Keep them working
  // until a key is saved in the admin panel, which always takes priority.
  if (p.value === "gemini" && !apiKey && process.env.GEMINI_API_KEY?.trim()) {
    apiKey = process.env.GEMINI_API_KEY.trim();
    if (!cfg.geminiModel?.trim() && process.env.GEMINI_MODEL?.trim()) model = process.env.GEMINI_MODEL.trim();
  }
  return { provider: p.value as AiProvider, label: p.label, apiKey, model };
}

export function cloudinaryConfig(cfg: Record<string, string>) {
  const cloudName = cfg.cloudinaryCloudName?.trim();
  const apiKey = cfg.cloudinaryApiKey?.trim();
  const apiSecret = cfg.cloudinaryApiSecret?.trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret, folder: cfg.cloudinaryFolder?.trim() || "dav-school" };
}
