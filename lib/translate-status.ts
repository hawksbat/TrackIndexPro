const STATUS_TRANSLATIONS: Record<string, string> = {
  "转运中": "En transit",
  "已签收": "Livre",
  "派送中": "En cours de livraison",
  "已出库": "Expedie",
  "已到达": "Arrive",
  "运输中": "Transport en cours",
  "到达目的国": "Arrive dans le pays de destination",
  "航班起飞": "Vol decolle",
  "航班落地": "Vol arrive",
  "交给当地承运商": "Remis au transporteur local",
  "shipment information received": "Information d'expedition recue",
  "your parcel will soon be handed over to us": "Votre colis sera bientot pris en charge",
  "arrived at the operating center": "Arrive au centre de tri",
  "the goods leave the operation center": "Le colis a quitte le centre de tri",
  "package has been packed and shipped": "Colis prepare et expedie",
  "package being sent to the airport for flight arrangement": "Colis envoye a l'aeroport pour attribution du vol",
  "expected flight date": "Date de vol prevue",
  "the flight has taken off": "Le vol a decolle",
  "the flight has landed and is awaiting panel removal": "Le vol est arrive et attend le dechargement",
  "undergoing customs clearance": "Dedouanement en cours",
  "customs clearance completed": "Dedouanement termine",
  "truck dispatch and delivery to service provider": "Acheminement vers le prestataire local",
  "votre colis est en transit": "En transit",
};

const FALLBACK_STATUS = "Mise a jour logistique";
const CHINESE_REGEX = /[\u3400-\u9FFF]/g;

function repairMojibake(input: string): string {
  if (!/[ÃÂâ€]/.test(input)) {
    return input;
  }

  try {
    const repaired = Buffer.from(input, "latin1").toString("utf8");
    return repaired.includes("�") ? input : repaired;
  } catch {
    return input;
  }
}

export function sanitizeNoChinese(value: string, fallback = ""): string {
  const repaired = repairMojibake(value);
  const cleaned = repaired.replace(CHINESE_REGEX, "").replace(/\s+/g, " ").trim();
  return cleaned || fallback;
}

export function translateStatus(rawStatus: string): string {
  const source = sanitizeNoChinese(rawStatus).trim();
  if (!source) {
    return "";
  }

  const lowered = source.toLowerCase();

  for (const [from, to] of Object.entries(STATUS_TRANSLATIONS)) {
    if (lowered.includes(from.toLowerCase())) {
      return to;
    }
  }

  if (CHINESE_REGEX.test(source)) {
    return FALLBACK_STATUS;
  }

  return sanitizeNoChinese(source, FALLBACK_STATUS);
}

export function translateDictionary(): Record<string, string> {
  return { ...STATUS_TRANSLATIONS };
}
