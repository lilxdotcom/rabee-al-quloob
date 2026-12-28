import WatchView, { watchMetadata } from "@/components/WatchView";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return watchMetadata(slug);
}
export default async function LecturePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <WatchView slug={slug} />;
}
