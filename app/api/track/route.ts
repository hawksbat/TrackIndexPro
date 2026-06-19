import { NextResponse } from "next/server";
import { parseTrackingHtml } from "@/lib/parse-tracking";
import { readProviders } from "@/lib/providers";

type TrackBody = {
  trackingNumber?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TrackBody;
    const trackingNumber = body.trackingNumber?.trim();

    if (!trackingNumber) {
      return NextResponse.json({ error: "Numero de suivi manquant." }, { status: 400 });
    }

    const providers = (await readProviders()).slice(0, 5);

    if (providers.length === 0) {
      return NextResponse.json({ error: "Aucun provider configure." }, { status: 500 });
    }

    const results = await Promise.all(
      providers.map(async (provider) => {
        try {
          const response = await fetch(provider.url, {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: `documentCode=${encodeURIComponent(trackingNumber)}`,
            cache: "no-store",
          });

          if (!response.ok) {
            return null;
          }

          const html = await response.text();
          const parsed = parseTrackingHtml({
            html,
            providerName: provider.name,
            providerUrl: provider.url,
            trackingNumber,
          });

          return parsed.valid ? parsed : null;
        } catch {
          return null;
        }
      }),
    );

    const valid = results.find((result) => result !== null);

    if (!valid) {
      return NextResponse.json(
        {
          found: false,
          message: "Aucun suivi valide trouve pour ce numero.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ found: true, data: valid });
  } catch {
    return NextResponse.json({ error: "Erreur interne de tracking." }, { status: 500 });
  }
}
