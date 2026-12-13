"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UserRole } from "@/src/lib/roles";

export function UserRoleSelect({
  uid,
  initialRole,
}: {
  uid: string;
  initialRole: UserRole;
}) {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>(initialRole);
  const [saving, setSaving] = useState(false);

  const handleChange = async (nextRole: UserRole) => {
    setRole(nextRole);
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${uid}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      if (res.ok) {
        router.refresh();
      } else {
        setRole(initialRole);
      }
    } catch {
      setRole(initialRole);
    } finally {
      setSaving(false);
    }
  };

  return (
    <select
      aria-label="User role"
      disabled={saving}
      value={role}
      onChange={(e) => handleChange(e.target.value as UserRole)}
      className="h-9 rounded-sm border border-rule-strong bg-paper px-2.5 text-xs font-medium text-ink disabled:opacity-50"
    >
      <option value="author">Author</option>
      <option value="reviewer">Reviewer</option>
      <option value="admin">Admin</option>
    </select>
  );
}
