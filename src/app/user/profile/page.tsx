// src/app/(user)/user/profile/page.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useAppDispatch } from "@/store/hooks";
import { showToast } from "@/store/slices/uiSlice";

// ─── Types ─────────────────────────────────────────────────────────────────────

interface ProfileForm {
  name: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface ProfileErrors {
  name?: string;
}

interface PasswordErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { data: session, update: updateSession } = useSession();
  const dispatch = useAppDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── State ──
  const [profileForm, setProfileForm] = useState<ProfileForm>({ name: "" });
  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileErrors, setProfileErrors] = useState<ProfileErrors>({});
  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({});
  const [isProfileSaving, setIsProfileSaving] = useState(false);
  const [isPasswordSaving, setIsPasswordSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>("");

  // Session থেকে initial data set করো
  useEffect(() => {
    if (session?.user) {
      setProfileForm({ name: session.user.name || "" });
      setAvatarPreview(session.user.avatar || "");
    }
  }, [session]);

  // ─── Avatar Upload ────────────────────────────────────────────────────────────
  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // File size check (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      dispatch(
        showToast({ message: "Image must be under 2MB", type: "error" }),
      );
      return;
    }

    setIsUploading(true);

    try {
      // File → base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
      });

      // Preview দেখাও (upload এর আগেই)
      setAvatarPreview(base64);

      // Cloudinary তে upload করো
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: base64 }),
      });

      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) {
        dispatch(showToast({ message: "Avatar upload failed", type: "error" }));
        setAvatarPreview(session?.user?.avatar || "");
        return;
      }

      const avatarUrl: string = uploadData.data.url;

      // DB তে save করো
      const updateRes = await fetch(`/api/users/${session?.user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: avatarUrl }),
      });

      if (!updateRes.ok) {
        dispatch(
          showToast({ message: "Failed to save avatar", type: "error" }),
        );
        return;
      }

      setAvatarPreview(avatarUrl);

      // NextAuth session update করো যাতে Navbar এও নতুন avatar দেখা যায়
      await updateSession({ avatar: avatarUrl });

      dispatch(
        showToast({ message: "Avatar updated successfully!", type: "success" }),
      );
    } catch {
      dispatch(showToast({ message: "Something went wrong", type: "error" }));
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  // ─── Profile Update ───────────────────────────────────────────────────────────
  function validateProfile(): boolean {
    const errors: ProfileErrors = {};
    if (!profileForm.name || profileForm.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }
    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateProfile()) return;

    setIsProfileSaving(true);
    try {
      const res = await fetch(`/api/users/${session?.user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileForm.name.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        dispatch(showToast({ message: data.message, type: "error" }));
        return;
      }

      // Session এ নাম update করো
      await updateSession({ name: profileForm.name.trim() });

      dispatch(
        showToast({
          message: "Profile updated successfully!",
          type: "success",
        }),
      );
    } catch {
      dispatch(showToast({ message: "Something went wrong", type: "error" }));
    } finally {
      setIsProfileSaving(false);
    }
  }

  // ─── Password Change ──────────────────────────────────────────────────────────
  function validatePassword(): boolean {
    const errors: PasswordErrors = {};
    if (!passwordForm.currentPassword) {
      errors.currentPassword = "Current password is required";
    }
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      errors.newPassword = "New password must be at least 6 characters";
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
    if (passwordForm.currentPassword === passwordForm.newPassword) {
      errors.newPassword = "New password must be different from current";
    }
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validatePassword()) return;

    setIsPasswordSaving(true);
    try {
      const res = await fetch(`/api/users/${session?.user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        dispatch(showToast({ message: data.message, type: "error" }));
        return;
      }

      // Form reset করো
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      dispatch(
        showToast({
          message: "Password changed successfully!",
          type: "success",
        }),
      );
    } catch {
      dispatch(showToast({ message: "Something went wrong", type: "error" }));
    } finally {
      setIsPasswordSaving(false);
    }
  }

  // ─── Render ───────────────────────────────────────────────────────────────────
  if (!session) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Manage your account information
        </p>
      </div>

      {/* ── Avatar Card ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-gray-900 mb-5">Profile Picture</h2>

        <div className="flex items-center gap-6">
          {/* Avatar Preview */}
          <div className="relative flex-shrink-0">
            <div
              className="w-24 h-24 rounded-2xl overflow-hidden bg-blue-100
              border-2 border-gray-100 shadow-sm"
            >
              {avatarPreview ? (
                <Image
                  src={avatarPreview}
                  alt="Avatar"
                  width={96}
                  height={96}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center
                  text-blue-600 font-bold text-3xl"
                >
                  {session.user.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Upload Loading Overlay */}
            {isUploading && (
              <div
                className="absolute inset-0 bg-black/40 rounded-2xl flex
                items-center justify-center"
              >
                <svg
                  className="animate-spin h-6 w-6 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Upload Button & Info */}
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm
                font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50
                disabled:cursor-not-allowed transition"
            >
              {isUploading ? "Uploading..." : "Change Photo"}
            </button>
            <p className="text-xs text-gray-400">
              JPG, PNG or WEBP. Max size 2MB.
            </p>
            {avatarPreview && (
              <button
                type="button"
                onClick={async () => {
                  setAvatarPreview("");
                  await fetch(`/api/users/${session.user.id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ avatar: "" }),
                  });
                  await updateSession({ avatar: "" });
                  dispatch(
                    showToast({ message: "Avatar removed", type: "info" }),
                  );
                }}
                className="text-xs text-red-500 hover:text-red-700
                  transition font-medium"
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Profile Info Card ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-gray-900 mb-5">Personal Information</h2>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) =>
                setProfileForm({ ...profileForm, name: e.target.value })
              }
              className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none
                transition focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${
                  profileErrors.name
                    ? "border-red-400 bg-red-50"
                    : "border-gray-200"
                }`}
            />
            {profileErrors.name && (
              <p className="text-red-500 text-xs mt-1">{profileErrors.name}</p>
            )}
          </div>

          {/* Email (read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email Address
              <span className="ml-2 text-xs text-gray-400 font-normal">
                (cannot be changed)
              </span>
            </label>
            <input
              type="email"
              value={session.user.email || ""}
              disabled
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200
                text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>

          {/* Role Badge */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Account Role
            </label>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1.5 rounded-full text-xs font-semibold
                capitalize
                ${
                  session.user.role === "admin"
                    ? "bg-purple-100 text-purple-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {session.user.role}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isProfileSaving}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700
                disabled:bg-blue-400 text-white text-sm font-semibold
                rounded-xl transition disabled:cursor-not-allowed
                flex items-center gap-2"
            >
              {isProfileSaving ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>

      {/* ── Password Card ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-gray-900 mb-1">Change Password</h2>
        <p className="text-sm text-gray-500 mb-5">
          Make sure your new password is at least 6 characters long.
        </p>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {/* Current Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  currentPassword: e.target.value,
                })
              }
              placeholder="••••••••"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none
                transition focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${
                  passwordErrors.currentPassword
                    ? "border-red-400 bg-red-50"
                    : "border-gray-200"
                }`}
            />
            {passwordErrors.currentPassword && (
              <p className="text-red-500 text-xs mt-1">
                {passwordErrors.currentPassword}
              </p>
            )}
          </div>

          {/* New Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  newPassword: e.target.value,
                })
              }
              placeholder="Min. 6 characters"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none
                transition focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${
                  passwordErrors.newPassword
                    ? "border-red-400 bg-red-50"
                    : "border-gray-200"
                }`}
            />
            {passwordErrors.newPassword && (
              <p className="text-red-500 text-xs mt-1">
                {passwordErrors.newPassword}
              </p>
            )}
          </div>

          {/* Confirm New Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  confirmPassword: e.target.value,
                })
              }
              placeholder="Repeat new password"
              className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none
                transition focus:ring-2 focus:ring-blue-500 focus:border-transparent
                ${
                  passwordErrors.confirmPassword
                    ? "border-red-400 bg-red-50"
                    : "border-gray-200"
                }`}
            />
            {passwordErrors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1">
                {passwordErrors.confirmPassword}
              </p>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPasswordSaving}
              className="px-6 py-2.5 bg-gray-900 hover:bg-gray-800
                disabled:bg-gray-400 text-white text-sm font-semibold
                rounded-xl transition disabled:cursor-not-allowed
                flex items-center gap-2"
            >
              {isPasswordSaving ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  Updating...
                </>
              ) : (
                "Update Password"
              )}
            </button>
          </div>
        </form>
      </div>

      {/* ── Danger Zone ── */}
      <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-6">
        <h2 className="font-bold text-red-600 mb-1">Account Info</h2>
        <p className="text-sm text-gray-500 mb-4">
          Account details and membership information.
        </p>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between py-2 border-b border-gray-50">
            <span className="text-gray-500">Member since</span>
            <span className="font-medium text-gray-800">
              {session.user
                ? new Date().toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                  })
                : "—"}
            </span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Account status</span>
            <span className="text-green-600 font-semibold">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
