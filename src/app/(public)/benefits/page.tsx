import type { Metadata } from "next";
import BenefitsView from "@/components/BenefitsView";
import { getBenefits } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "الفوائد",
  description: "فوائد القرآن الكريم وحفظه المستوحاة من الآيات والأحاديث مع شرحها في منصة ربيع القلوب.",
};

export default async function BenefitsPage() {
  const items = await getBenefits();
  return <BenefitsView items={items} />;
}
