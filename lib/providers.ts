import { promises as fs } from "node:fs";
import path from "node:path";
import type { ProviderConfig } from "./types";

const PROVIDERS_PATH = path.join(process.cwd(), "providers.json");
const DEFAULT_PROVIDERS: ProviderConfig[] = [
  {
    name: "Provider 1",
    url: "http://193.112.141.69:8082/en/trackIndex.htm",
  },
  {
    name: "Provider 2",
    url: "http://www.666post.com:8082/en/trackIndex.htm",
  },
  {
    name: "Provider 3",
    url: "http://111.230.53.56:8082/en/trackIndex.htm",
  },
];

function normalizeProviders(raw: unknown): ProviderConfig[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_PROVIDERS;
  }

  const providers = raw
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const maybe = item as { name?: unknown; url?: unknown };
      const name = typeof maybe.name === "string" ? maybe.name.trim() : "";
      const url = typeof maybe.url === "string" ? maybe.url.trim() : "";

      if (!name || !url) {
        return null;
      }

      return { name, url };
    })
    .filter((provider): provider is ProviderConfig => provider !== null)
    .slice(0, 5);

  return providers.length > 0 ? providers : DEFAULT_PROVIDERS;
}

export async function readProviders(): Promise<ProviderConfig[]> {
  try {
    const content = await fs.readFile(PROVIDERS_PATH, "utf8");
    return normalizeProviders(JSON.parse(content));
  } catch {
    await writeProviders(DEFAULT_PROVIDERS);
    return DEFAULT_PROVIDERS;
  }
}

export async function writeProviders(input: ProviderConfig[]): Promise<ProviderConfig[]> {
  const normalized = normalizeProviders(input);
  await fs.writeFile(PROVIDERS_PATH, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
  return normalized;
}
