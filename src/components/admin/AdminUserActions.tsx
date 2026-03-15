// src/components/admin/AdminUserActions.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROLES } from "@/constants";

interface Props {
  userId: string;
  currentRole: string;
  isBanned: boolean;
}

export default function AdminUserActions({
  userId,
  currentRole,
  isBanned,
}: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleUpdate(data: { role?: string; isBanned?: boolean }) {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error("Update failed:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {/* Role Toggle */}
      <button
        onClick={() =>
          handleUpdate({
            role: currentRole === ROLES.ADMIN ? ROLES.USER : ROLES.ADMIN,
          })
        }
        disabled={isLoading}
        className={`px-3 py-1.5 rounded-lg border text-xs font-medium
          transition disabled:opacity-50 disabled:cursor-not-allowed
          ${
            currentRole === ROLES.ADMIN
              ? "border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
              : "border-gray-200 text-gray-600 hover:bg-gray-50"
          }`}
      >
        {currentRole === ROLES.ADMIN ? "Remove Admin" : "Make Admin"}
      </button>

      {/* Ban / Unban Toggle */}
      <button
        onClick={() => handleUpdate({ isBanned: !isBanned })}
        disabled={isLoading}
        className={`px-3 py-1.5 rounded-lg border text-xs font-medium
          transition disabled:opacity-50 disabled:cursor-not-allowed
          ${
            isBanned
              ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
              : "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
          }`}
      >
        {isLoading ? "..." : isBanned ? "Unban" : "Ban"}
      </button>
    </div>
  );
}
