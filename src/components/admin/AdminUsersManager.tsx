"use client";

import { useCallback, useEffect, useState } from "react";
import type { UserRole } from "@/lib/types";
import { adminApi } from "./api";

interface UserRow {
  id: string;
  full_name: string;
  created_at: string;
  role: UserRole;
}

const ROLE_LABELS: Record<UserRole, string> = {
  user: "مستخدم",
  admin: "مسؤول",
  super_admin: "مسؤول عام",
};

export default function AdminUsersManager({ superAdmin }: { superAdmin: boolean }) {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    try {
      setRows((await adminApi<{ data: UserRow[] }>("users")).data ?? []);
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "تعذّر التحميل"); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function changeRole(id: string, role: UserRole) {
    setError("");
    setStatus("");
    try {
      await adminApi("users", { method: "PATCH", body: { user_id: id, role } });
      setStatus("تم تحديث الدور بنجاح.");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "تعذّر تغيير الدور"); }
  }

  const visible = rows.filter((r) => !search || `${r.full_name} ${r.id}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-bold text-ink">إدارة المستخدمين</h2><p className="text-sm text-muted">{rows.length} حساب مسجّل</p></div>
      {error && <p role="alert" className="rounded-lg bg-[#FDF2F2] px-4 py-2.5 text-sm text-[#A33B3B]">{error}</p>}
      {status && <p role="status" className="rounded-lg bg-brand-light px-4 py-2.5 text-sm text-brand-deep">{status}</p>}
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم..."
        className="w-full max-w-sm rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none" />
      <div className="overflow-x-auto rounded-xl border border-line bg-white card-shadow">
        <table className="w-full min-w-[600px] text-right text-sm">
          <thead className="border-b border-line bg-warm text-xs text-muted">
            <tr><th className="px-4 py-3">الاسم</th><th className="px-4 py-3">تاريخ التسجيل</th><th className="px-4 py-3">الدور</th></tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className="border-b border-line/70 last:border-0">
                <td className="px-4 py-3 font-medium">{r.full_name || "بدون اسم"}<span className="block text-[11px] text-muted" dir="ltr">{r.id}</span></td>
                <td className="px-4 py-3 text-xs text-muted">{new Intl.DateTimeFormat("ar", { dateStyle: "short" }).format(new Date(r.created_at))}</td>
                <td className="px-4 py-3">
                  {superAdmin ? (
                    <select value={r.role} onChange={(e) => changeRole(r.id, e.target.value as UserRole)}
                      className="rounded-lg border border-line bg-warm px-3 py-1.5 text-sm">
                      <option value="user">{ROLE_LABELS.user}</option>
                      <option value="admin">{ROLE_LABELS.admin}</option>
                      <option value="super_admin">{ROLE_LABELS.super_admin}</option>
                    </select>
                  ) : (
                    <span className="rounded-md bg-brand-light px-2.5 py-1 text-xs font-bold text-brand-deep">{ROLE_LABELS[r.role]}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!superAdmin && <p className="text-xs text-muted">تغيير الأدوار متاح للمسؤول العام فقط.</p>}
    </div>
  );
}
