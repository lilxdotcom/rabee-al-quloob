import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "./supabase/server";
import type { UserRole } from "./types";

export interface AuthContext {
  user: User;
  role: UserRole;
  admin: boolean;
  superAdmin: boolean;
  fullName: string;
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [roleRes, profileRes] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ]);
  const role = (roleRes.data?.role as UserRole) ?? "user";
  return {
    user,
    role,
    admin: role === "admin" || role === "super_admin",
    superAdmin: role === "super_admin",
    fullName: profileRes.data?.full_name || user.email?.split("@")[0] || "",
  };
}

export async function requireUser(): Promise<AuthContext> {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/login?next=/profile");
  return ctx;
}

/**
 * Server-side admin authorization. Every admin page and admin API handler must
 * call this (or getAuthContext and check ctx.admin) independently.
 */
export async function getAdminContext(): Promise<AuthContext | null> {
  const ctx = await getAuthContext();
  return ctx?.admin ? ctx : null;
}

export async function requireAdmin(): Promise<AuthContext> {
  const ctx = await getAdminContext();
  if (!ctx) redirect("/dashboard");
  return ctx;
}
