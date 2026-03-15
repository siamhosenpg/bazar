// src/app/(admin)/admin/users/page.tsx

import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { ROLES } from "@/constants";
import AdminUserActions from "@/components/admin/AdminUserActions";

async function getUsers() {
  await connectDB();
  const users = await User.find({})
    .select("-password")
    .sort({ createdAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(users));
}

export default async function AdminUsersPage() {
  const users = await getUsers();

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {users.length} total users
        </p>
      </div>

      {/* Table */}
      <div
        className="bg-white rounded-2xl border border-gray-100 shadow-sm
        overflow-hidden"
      >
        {users.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <p className="font-medium">No users found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  User
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Role
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Status
                </th>
                <th className="text-left px-6 py-4 font-semibold text-gray-600">
                  Joined
                </th>
                <th className="text-right px-6 py-4 font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(
                (user: {
                  _id: string;
                  name: string;
                  email: string;
                  role: string;
                  isBanned: boolean;
                  avatar?: string;
                  createdAt: string;
                }) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition">
                    {/* User Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-full bg-blue-100 flex
                        items-center justify-center text-blue-700 font-bold
                        text-sm flex-shrink-0"
                        >
                          {user.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            user.name?.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1
                      rounded-full capitalize
                      ${
                        user.role === ROLES.ADMIN
                          ? "bg-purple-100 text-purple-700"
                          : "bg-blue-50 text-blue-700"
                      }`}
                      >
                        {user.role}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1
                      rounded-full flex items-center gap-1 w-fit
                      ${
                        user.isBanned
                          ? "bg-red-50 text-red-600"
                          : "bg-green-50 text-green-700"
                      }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full
                        ${user.isBanned ? "bg-red-500" : "bg-green-500"}`}
                        />
                        {user.isBanned ? "Banned" : "Active"}
                      </span>
                    </td>

                    {/* Joined Date */}
                    <td className="px-6 py-4 text-gray-500 text-xs">
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <AdminUserActions
                        userId={user._id}
                        currentRole={user.role}
                        isBanned={user.isBanned}
                      />
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
