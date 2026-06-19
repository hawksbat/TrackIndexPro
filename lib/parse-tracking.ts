import * as cheerio from "cheerio";
import { buildLocalCarrierUrl, hasLocalCarrierSignal } from "./local-carrier";
import { inferHeadline, inferPhase, isDeliveredText } from "./shipment-stage";
import { sanitizeNoChinese, translateStatus } from "./translate-status";
import type { TrackingEvent, TrackingResult } from "./types";

const DATE_REGEX = /(20\d{2}[-/.]\d{1,2}[-/.]\d{1,2}(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?)/;
const PLACEHOLDER_REGEX = /^(?:\s|\u00a0|\[\]|【】|\/|\-|null|none|n\/a)*$/i;

function safeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function cleanValue(value: string): string {
  const text = safeText(value).replace(/\u00a0/g, " ");
  if (!text || PLACEHOLDER_REGEX.test(text)) {
    return "";
  }

  const collapsed = text
    .replace(/^[:\-\s]+/, "")
    .replace(/[\s:|\-]+$/, "")
    .trim();

  if (!collapsed || PLACEHOLDER_REGEX.test(collapsed)) {
    return "";
  }

  return collapsed;
}

function extractTopTrackingNumber($: cheerio.CheerioAPI): string {
  const heading = cleanValue($(".danhao").first().text());
  const match = heading.match(/[A-Z0-9]{8,}/i);
  return match ? match[0].toUpperCase() : "";
}

function extractSummaryMap($: cheerio.CheerioAPI): Record<string, string> {
  const map: Record<string, string> = {};
  const rows = $(".menu_ ul");

  if (rows.length < 2) {
    return map;
  }

  const headerCells = rows
    .eq(0)
    .find("li")
    .toArray()
    .map((li) => safeText($(li).text()).toLowerCase());

  const valueCells = rows
    .eq(1)
    .find("li")
    .toArray()
    .map((li) => cleanValue($(li).text()));

  headerCells.forEach((header, index) => {
    const key = header.replace(/\s+/g, " ").trim();
    if (!key) {
      return;
    }

    map[key] = valueCells[index] || "";
  });

  return map;
}

function findSummaryValue(summary: Record<string, string>, aliases: string[]): string {
  for (const [key, value] of Object.entries(summary)) {
    if (!value) {
      continue;
    }

    if (aliases.some((alias) => key.includes(alias))) {
      return value;
    }
  }

  return "";
}

function extractPackagesCount(text: string): number | null {
  const match = text.match(/(?:number\s+of\s+packages|packages|colis)\s*[:=]?\s*(\d{1,3})/i);
  if (!match) {
    return null;
  }

  const count = Number.parseInt(match[1], 10);
  return Number.isNaN(count) ? null : count;
}

function normalizeEvent(date: string, location: string, status: string): TrackingEvent | null {
  const cleanDate = sanitizeNoChinese(cleanValue(date));
  const cleanLocation = sanitizeNoChinese(cleanValue(location), "Localisation non precisee");
  const cleanStatus = translateStatus(cleanValue(status));

  if (!cleanDate && !cleanStatus) {
    return null;
  }

  return {
    date: cleanDate || "Date non precisee",
    location: cleanLocation,
    status: cleanStatus || "Mise a jour logistique",
  };
}

function parseEventDate(value: string): number {
  const normalized = value.replace(/\./g, "-").replace(/\//g, "-").trim();
  const parsed = Date.parse(normalized);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function extractEvents($: cheerio.CheerioAPI): TrackingEvent[] {
  const events: TrackingEvent[] = [];

  $(".men_li ul").each((_, list) => {
    const cells = $(list)
      .find("li")
      .toArray()
      .map((cell) => safeText($(cell).text()))
      .filter(Boolean);

    if (cells.length < 3) {
      return;
    }

    const joinedLower = cells.join(" ").toLowerCase();
    if (/\bdate\b/.test(joinedLower) && /\blocation\b/.test(joinedLower) && /trace/.test(joinedLower)) {
      return;
    }

    const date = cells.find((cell) => DATE_REGEX.test(cell)) || cells[0];
    const location = cells[1] || "";
    const status = cells.slice(2).join(" ");
    const event = normalizeEvent(date, location, status);

    if (event && event.date !== "Date non precisee") {
      events.push(event);
    }
  });

  $("table").each((_, table) => {
    $(table)
      .find("tr")
      .each((__, row) => {
        const cells = $(row)
          .find("th,td")
          .toArray()
          .map((cell) => safeText($(cell).text()))
          .filter(Boolean);

        if (cells.length < 2) {
          return;
        }

        const joinedLower = cells.join(" ").toLowerCase();
        if (/\bdate\b/.test(joinedLower) && /\blocation\b/.test(joinedLower) && /trace/.test(joinedLower)) {
          return;
        }

        const dateCell = cells.find((cell) => DATE_REGEX.test(cell));
        if (!dateCell) {
          return;
        }

        const location = cells[1] || "";
        const status = cells.slice(2).join(" ") || cells[1] || "";
        const event = normalizeEvent(dateCell, location, status);

        if (event) {
          events.push(event);
        }
      });
  });

    $("li,p").each((_, node) => {
    const line = safeText($(node).text());
    if (!DATE_REGEX.test(line) || line.length < 8) {
      return;
    }

    const date = line.match(DATE_REGEX)?.[1] ?? "";
    const rest = line.replace(date, "").replace(/^[\s:|\-]+/, "");
      if (rest.trim().length < 4) {
        return;
      }

    const segments = rest.split(/\||\s{2,}|\s-\s/).map((part) => safeText(part)).filter(Boolean);
      if (segments.length === 0) {
        return;
      }

    const location = segments[0] || "Localisation non precisee";
    const status = segments.slice(1).join(" ") || segments[0] || "Mise a jour logistique";
    const event = normalizeEvent(date, location, status);

    if (event) {
      events.push(event);
    }
  });

  const unique = new Map<string, TrackingEvent>();
  for (const event of events) {
    const key = `${event.date}__${event.location}__${event.status}`;
    if (!unique.has(key)) {
      unique.set(key, event);
    }
  }

  return Array.from(unique.values())
    .filter((event) => !PLACEHOLDER_REGEX.test(event.status))
    .sort((a, b) => parseEventDate(b.date) - parseEventDate(a.date));
}

export function parseTrackingHtml(params: {
  html: string;
  providerName: string;
  providerUrl: string;
  trackingNumber: string;
}): TrackingResult {
  const $ = cheerio.load(params.html);
  const wholeText = safeText($.root().text());
  const summary = extractSummaryMap($);

  const parsedTrackingNumber = extractTopTrackingNumber($);
  const referenceNumber = cleanValue(findSummaryValue(summary, ["reference", "ref"]));
  const country = sanitizeNoChinese(cleanValue(findSummaryValue(summary, ["country", "destination"])));
  const date = sanitizeNoChinese(cleanValue(findSummaryValue(summary, ["date", "time", "update"])));
  const lastRecordRaw = cleanValue(findSummaryValue(summary, ["last record", "status", "latest event"]));
  const consigneeName = sanitizeNoChinese(cleanValue(findSummaryValue(summary, ["consigneename", "consignee", "receiver", "recipient"])));
  const events = extractEvents($);

  const translatedLastRecord = translateStatus(lastRecordRaw);
  const packagesCount = extractPackagesCount(wholeText);

  const base: TrackingResult = {
    providerName: params.providerName,
    providerUrl: params.providerUrl,
    trackingNumber: sanitizeNoChinese(parsedTrackingNumber) || params.trackingNumber,
    referenceNumber: sanitizeNoChinese(referenceNumber),
    country,
    date,
    lastRecord: translatedLastRecord,
    consigneeName,
    packagesCount,
    events,
    handedToLocalCarrier: false,
    localCarrierUrl: null,
    currentStatus: "",
    phase: 1,
    valid: false,
  };

  base.valid = Boolean(base.country || base.lastRecord || base.events.length > 0);
  base.currentStatus = inferHeadline({
    currentStatus: base.lastRecord,
    handedToLocalCarrier: false,
    phase: 1,
  });
  base.handedToLocalCarrier = hasLocalCarrierSignal(base);
  base.phase = inferPhase(base);

  const deliveredFromHistory = base.events.some((event) => isDeliveredText(event.status));
  if (deliveredFromHistory) {
    base.phase = 6;
    base.handedToLocalCarrier = false;
  }

  base.currentStatus = inferHeadline(base);
  base.localCarrierUrl = base.handedToLocalCarrier
    ? buildLocalCarrierUrl(base.trackingNumber || params.trackingNumber)
    : null;

  return base;
}
