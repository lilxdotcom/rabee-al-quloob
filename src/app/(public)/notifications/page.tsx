import type { Metadata } from "next";
import NotificationsList from "@/components/NotificationsList";
import { getAuthContext } from "@/lib/auth";
import { getNotifications } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "الإشعارات",
  description: "إشعارات وتنبيهات منصة ربيع القلوب.",
  robots: { index: false, follow: false },
};

export default async function NotificationsPage() {
  const ctx = await getAuthContext();
  const items = await getNotifications(ctx?.user.id);
  return <NotificationsList items={items} authenticated={Boolean(ctx)} />;
}
