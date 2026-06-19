import { PremiumBanner } from "@/components/PremiumBanner";
import { TrackingSearch } from "@/components/TrackingSearch";

type Props = {
  params: Promise<{ trackingNumber: string }>;
};

export default async function SharedTrackingPage({ params }: Props) {
  const { trackingNumber } = await params;

  return (
    <main className="min-h-screen pb-12">
      <PremiumBanner />
      <TrackingSearch initialTrackingNumber={trackingNumber} />
    </main>
  );
}
