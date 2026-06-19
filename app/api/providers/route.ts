import { NextResponse } from "next/server";
import { readProviders, writeProviders } from "@/lib/providers";
import type { ProviderConfig } from "@/lib/types";

const ADMIN_CODE = "7472";

type ProvidersBody = {
  code?: string;
  providers?: ProviderConfig[];
};

export async function GET() {
  const providers = await readProviders();
  return NextResponse.json({ providers });
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as ProvidersBody;

    if (body.code !== ADMIN_CODE) {
      return NextResponse.json({ error: "Code admin invalide." }, { status: 401 });
    }

    const providers = Array.isArray(body.providers) ? body.providers.slice(0, 5) : [];

    if (providers.length === 0) {
      return NextResponse.json({ error: "La liste des providers ne peut pas etre vide." }, { status: 400 });
    }

    const hasInvalid = providers.some((provider) => !provider.name?.trim() || !provider.url?.trim());
    if (hasInvalid) {
      return NextResponse.json({ error: "Chaque provider doit contenir un nom et une URL." }, { status: 400 });
    }

    const saved = await writeProviders(providers);
    return NextResponse.json({ providers: saved });
  } catch {
    return NextResponse.json({ error: "Impossible de sauvegarder les providers." }, { status: 500 });
  }
}
