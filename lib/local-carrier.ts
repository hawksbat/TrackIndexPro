import type { TrackingResult } from "./types";
import { isDeliveredText } from "./shipment-stage";

const STRONG_LOCAL_CARRIER_KEYWORDS = [
  "handed over",
  "remis au transporteur local",
  "delivery service provider",
  "local carrier",
  "last mile",
  "awaiting pickup",
  "site de distribution",
  "en cours de livraison",
  "out for delivery",
  "pret pour la livraison",
  "mis en livraison",
  "en livraison",
];

const WEAK_LOCAL_CARRIER_KEYWORDS = [
  "colissimo",
  "la poste",
  "chronopost",
  "transporteur local",
];

const PRE_ALERT_KEYWORDS = [
  "will soon be handed over",
  "bientot confie",
  "bientot nous etre confie",
  "en cours de preparation",
  "shipment information received",
  "information d'expedition recue",
  "site de tri",
  "operation center",
  "center of sorting",
  "centre de tri",
  "quitte le centre de tri",
  "arrive au centre de tri",
  "expected flight date",
  "flight",
  "vol",
  "customs",
  "dedouanement",
  "cn",
  "china",
  "chine",
];

const LOCAL_CONFIRMED_PATTERNS = [
  "votre colis est sur son site de distribution",
  "delivery service provider awaits scanning",
  "handed over",
  "mis en livraison",
  "out for delivery",
];

export function hasLocalCarrierSignal(result: Pick<TrackingResult, "events" | "lastRecord" | "currentStatus">): boolean {
  const corpus = [
    result.lastRecord,
    result.currentStatus,
    ...result.events.map((event) => `${event.location} ${event.status}`),
  ]
    .join(" ")
    .toLowerCase();

  if (isDeliveredText(corpus)) {
    return false;
  }

  if (LOCAL_CONFIRMED_PATTERNS.some((keyword) => corpus.includes(keyword))) {
    return true;
  }

  const hasStrong = STRONG_LOCAL_CARRIER_KEYWORDS.some((keyword) => corpus.includes(keyword));
  const hasWeak = WEAK_LOCAL_CARRIER_KEYWORDS.some((keyword) => corpus.includes(keyword));
  const hasPreAlert = PRE_ALERT_KEYWORDS.some((keyword) => corpus.includes(keyword));

  if (hasStrong) {
    return true;
  }

  // Brand/local terms alone are not enough when all signals still indicate origin/international transit.
  if (hasWeak && !hasPreAlert) {
    return true;
  }

  return false;
}

export function buildLocalCarrierUrl(trackingNumber: string): string {
  return `https://www.laposte.fr/outils/suivre-vos-envois?code=${encodeURIComponent(trackingNumber)}`;
}
