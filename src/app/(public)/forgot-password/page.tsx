import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "استعادة كلمة المرور", robots: { index: false, follow: false } };
export default function ForgotPasswordPage() {
  return <AuthForm mode="forgot" />;
}
