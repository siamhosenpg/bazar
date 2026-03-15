// src/app/(admin)/layout.tsx

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { ROLES } from "@/constants";
import AdminSidebar from "@/components/layout/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // Server-side double check (middleware এও আছে)
  if (!session || session.user.role !== ROLES.ADMIN) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        {/* Admin Topbar */}
        <header
          className="h-16 bg-white border-b border-gray-100 flex items-center
          justify-end px-8 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-800">
                {session.user.name}
              </p>
              <p className="text-xs text-purple-600 font-medium">
                Administrator
              </p>
            </div>
            <div
              className="w-9 h-9 rounded-full bg-purple-100 flex items-center
              justify-center text-purple-700 font-bold text-sm"
            >
              {session.user.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
