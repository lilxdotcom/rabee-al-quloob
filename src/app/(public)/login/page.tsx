import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getAuthContext } from "@/lib/auth";
import { parseSearchParams, type RawParams } from "@/lib/params";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تسجيل الدخول", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const params = await parseSearchParams(searchParams);
  const activated = params.activated === "1";
  const ctx = await getAuthContext();
  if (ctx && !activated) redirect("/profile");
  return <AuthForm mode="login" next={params.next} activated={activated} />;
}
