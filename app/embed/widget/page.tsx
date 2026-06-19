import { TrackingSearch } from "@/components/TrackingSearch";

type Props = {
  searchParams: Promise<{ tracking?: string }>;
};

export default async function EmbedWidgetPage({ searchParams }: Props) {
  const params = await searchParams;
  const tracking = typeof params.tracking === "string" ? params.tracking : "";

  return (
    <main className="min-h-screen bg-transparent p-3 md:p-4">
      <TrackingSearch initialTrackingNumber={tracking} showTopNav={false} compact />
    </main>
  );
}
