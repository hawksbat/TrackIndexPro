import { PremiumBanner } from "@/components/PremiumBanner";
import { TrackingSearch } from "@/components/TrackingSearch";

export default function Home() {
  return (
    <main className="min-h-screen pb-12">
      <PremiumBanner />
      <TrackingSearch />
    </main>
  );
}
