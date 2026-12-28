import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getAuthContext } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "إنشاء حساب", robots: { index: false, follow: false } };

export default async function RegisterPage() {
  const ctx = await getAuthContext();
  if (ctx) redirect("/profile");
  return <AuthForm mode="register" />;
}
