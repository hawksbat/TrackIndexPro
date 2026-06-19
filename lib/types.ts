export type TrackingEvent = {
  date: string;
  location: string;
  status: string;
};

export type TrackingResult = {
  providerName: string;
  providerUrl: string;
  trackingNumber: string;
  referenceNumber: string;
  country: string;
  date: string;
  lastRecord: string;
  consigneeName: string;
  packagesCount: number | null;
  events: TrackingEvent[];
  handedToLocalCarrier: boolean;
  localCarrierUrl: string | null;
  currentStatus: string;
  phase: number;
  valid: boolean;
};

export type ProviderConfig = {
  name: string;
  url: string;
};
