"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Button from "@/components/common/Button";
import { useAuth } from "@/components/auth/AuthProvider";
import { Mail, GraduationCap, BookOpen, Edit3, Check, X, Plus } from "lucide-react";

export default function ProfilePage() {
  const { user, isAuthenticated, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newRole, setNewRole] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    college: "",
    course: "",
    branch: "",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || "",
        college: user.college || "",
        course: user.course || "",
        branch: user.branch || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      await updateProfile(form);
      setEditing(false);
      setMessage("Profile updated.");
    } catch (err) {
      setMessage(err.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const addRole = async () => {
    if (!newRole.trim() || !isAuthenticated) return;
    const next = Array.from(new Set([...(user.targetRoles || []), newRole.trim()]));
    try {
      await updateProfile({ targetRoles: next });
      setNewRole("");
    } catch {}
  };

  const removeRole = async (role) => {
    if (!isAuthenticated) return;
    const next = (user.targetRoles || []).filter((r) => r !== role);
    try {
      await updateProfile({ targetRoles: next });
    } catch {}
  };

  if (!isAuthenticated) {
    return (
      <DashboardLayout title="My Profile">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-gray-200 p-10 text-center shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign in to manage your profile</h2>
          <p className="text-gray-500 mb-6">
            Create an account or log in to save your profile, target roles, and interview history.
          </p>
          <div className="flex justify-center gap-3">
            <Button href="/login" variant="primary">Sign In</Button>
            <Button href="/signup" variant="outline">Create Account</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const initials = (user.fullName || "U")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <DashboardLayout title="My Profile">
      <div className="max-w-4xl mx-auto">
        {message && (
          <div className="mb-4 p-3 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-sm">
            {message}
          </div>
        )}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-8">
          <div
            className="h-32 relative"
            style={{ background: "linear-gradient(135deg, #0d9488 0%, #0891b2 100%)" }}
          />
          <div className="px-6 sm:px-10 pb-8 relative">
            <div
              className="w-24 h-24 sm:w-28 sm:h-28 -mt-12 sm:-mt-14 mb-5 rounded-full border-4 border-white shadow-md flex items-center justify-center text-white text-3xl font-extrabold"
              style={{ background: "linear-gradient(135deg, #0f766e, #0891b2)" }}
            >
              {initials}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                {editing ? (
                  <input
                    className="text-2xl font-bold text-gray-900 border border-gray-300 rounded-lg px-3 py-1 mb-2"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  />
                ) : (
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{user.fullName}</h2>
                )}
                <p className="text-gray-500 flex items-center gap-2 mb-3">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </p>
                <span className="px-3 py-1 bg-teal-50 text-teal-700 text-xs font-semibold rounded-full border border-teal-100 uppercase tracking-wide">
                  Candidate ID: {user.id}
                </span>
              </div>

              {editing ? (
                <div className="flex gap-2">
                  <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
                    <Check className="w-4 h-4 mr-1" /> {saving ? "Saving..." : "Save"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                    <X className="w-4 h-4 mr-1" /> Cancel
                  </Button>
                </div>
              ) : (
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <Edit3 className="w-4 h-4 mr-2" /> Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-5 border-b border-gray-100 pb-3">
              Academic Information
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-teal-600 mt-1" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-gray-500 mb-1">College / University</p>
                  {editing ? (
                    <input
                      className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                      value={form.college}
                      onChange={(e) => setForm({ ...form, college: e.target.value })}
                    />
                  ) : (
                    <p className="text-base font-semibold text-gray-900">{user.college || "—"}</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-teal-600 mt-1" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-gray-500 mb-1">Course &amp; Branch</p>
                  {editing ? (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                        placeholder="Course"
                        value={form.course}
                        onChange={(e) => setForm({ ...form, course: e.target.value })}
                      />
                      <input
                        className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                        placeholder="Branch"
                        value={form.branch}
                        onChange={(e) => setForm({ ...form, branch: e.target.value })}
                      />
                    </div>
                  ) : (
                    <p className="text-base font-semibold text-gray-900">
                      {user.course || "—"} {user.branch ? `in ${user.branch}` : ""}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-5 border-b border-gray-100 pb-3">
              Target Roles
            </h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {(user.targetRoles || []).map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg border border-gray-200"
                >
                  {role}
                  <button
                    onClick={() => removeRole(role)}
                    className="text-gray-400 hover:text-rose-500"
                    title="Remove role"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                placeholder="Add target role (e.g. ML Engineer)"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addRole()}
              />
              <Button variant="outline" size="sm" onClick={addRole}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Link href="/interview" className="text-sm font-semibold text-teal-600 hover:underline">
            Ready to practice? Launch AI Interview →
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
