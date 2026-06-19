import type { TrackingResult } from "./types";

const STAGES = [
  "Preparation",
  "Chine",
  "Vol international",
  "France",
  "Transporteur local",
  "Livraison",
] as const;

export function getStageLabels(): readonly string[] {
  return STAGES;
}

export function isDeliveredText(text: string): boolean {
  const normalized = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return /\blivre\b|\blivree\b|delivered|signed|distribution complete|boite aux lettres|boite a lettres/.test(normalized);
}

export function inferPhase(result: Pick<TrackingResult, "events" | "country" | "lastRecord" | "currentStatus" | "handedToLocalCarrier">): number {
  const allText = [result.lastRecord, result.currentStatus, ...result.events.map((event) => `${event.location} ${event.status}`)]
    .join(" ")
    .toLowerCase();

  if (isDeliveredText(allText)) {
    return 6;
  }

  if (
    result.handedToLocalCarrier ||
    /delivery service provider|site de distribution|en cours de livraison|out for delivery|mis en livraison|awaiting pickup|local carrier|last mile/.test(allText)
  ) {
    return 5;
  }

  if (/arrive dans le pays de destination|customs clearance completed|dedouanement termine|site de distribution/.test(allText)) {
    return 4;
  }

  if (/vol|flight|airline|decolle|flight has landed|awaiting panel removal|airport/.test(allText)) {
    return 3;
  }

  if (/china|chine|shenzhen|guangzhou|beijing|export|packed and shipped|operation center|centre de tri/.test(allText)) {
    return 2;
  }

  return 1;
}

export function inferHeadline(result: Pick<TrackingResult, "currentStatus" | "handedToLocalCarrier" | "phase">): string {
  const meaningfulStatus = result.currentStatus
    .trim()
    .replace(/\s+/g, " ");
  const hasMeaningfulStatus = meaningfulStatus.length > 1 && !/^[\/:\-|_\[\]{}()]+$/.test(meaningfulStatus);

  if (result.phase === 6) {
    return "Livre";
  }

  if (result.handedToLocalCarrier || result.phase === 5) {
    return "Chez le transporteur local";
  }

  if (result.phase === 4) {
    return "Arrive en France";
  }

  if (result.phase === 3) {
    return "En vol international";
  }

  if (hasMeaningfulStatus) {
    return meaningfulStatus;
  }

  if (result.phase === 2) {
    return "En transit en Chine";
  }

  return "Preparation";
}
