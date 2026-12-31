"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Mic2,
  History,
  User,
  FileBarChart2,
  LogOut,
  Menu,
  X,
  Home,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "AI Interview", href: "/interview", icon: Mic2 },
    { name: "MCQ Practice", href: "/mcq", icon: BookOpen },
    { name: "Reports & PDF", href: "/feedback", icon: FileBarChart2 },
    { name: "Interview History", href: "/history", icon: History },
    { name: "Profile", href: "/profile", icon: User },
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const toggleMobileMenu = () => setIsMobileOpen(!isMobileOpen);

  const SidebarContent = () => (
    <>
      <Link
        href="/"
        className="flex h-16 shrink-0 items-center gap-2.5 px-6 border-b border-gray-100 hover:bg-gray-50/70 transition-colors"
      >
        <div
          className="p-1.5 rounded-lg shadow-sm"
          style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
        >
          <Mic2 className="text-white h-5 w-5" />
        </div>
        <span className="font-bold text-xl tracking-tight text-gray-900">
          Interview<span className="text-teal-600">AI</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col overflow-y-auto pt-6 px-4">
        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-teal-50 text-teal-700"
                    : "text-gray-700 hover:bg-gray-50 hover:text-teal-700"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    isActive ? "text-teal-600" : "text-gray-400 group-hover:text-teal-600"
                  }`}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pb-6 space-y-1.5 pt-6 border-t border-gray-100">
          <Link
            href="/"
            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-teal-700 transition-colors"
          >
            <Home className="h-5 w-5 text-gray-400 group-hover:text-teal-600" />
            Landing Page
          </Link>
          <button
            onClick={handleLogout}
            className="w-full group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-rose-50 hover:text-rose-600 transition-colors"
          >
            <LogOut className="h-5 w-5 text-gray-400 group-hover:text-rose-600" />
            Logout
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <div className="no-print lg:hidden fixed top-0 w-full bg-white border-b border-gray-100 z-40 flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div
            className="p-1.5 rounded-lg"
            style={{ background: "linear-gradient(135deg, #0d9488, #0891b2)" }}
          >
            <Mic2 className="text-white h-5 w-5" />
          </div>
          <span className="font-bold tracking-tight text-gray-900">
            Interview<span className="text-teal-600">AI</span>
          </span>
        </Link>
        <button onClick={toggleMobileMenu} className="p-2 text-gray-500 hover:bg-gray-50 rounded-md">
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {isMobileOpen && (
        <div
          className="no-print lg:hidden fixed inset-0 z-40 bg-gray-900/50 backdrop-blur-sm"
          onClick={toggleMobileMenu}
        />
      )}

      <div
        className={`no-print lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white transform transition-transform duration-300 ease-in-out ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        } flex flex-col`}
      >
        <div className="absolute right-4 top-4">
          <button onClick={toggleMobileMenu} className="p-1 text-gray-500 hover:bg-gray-100 rounded-md">
            <X className="h-6 w-6" />
          </button>
        </div>
        <SidebarContent />
      </div>

      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:bg-white lg:border-r lg:border-gray-100 lg:z-40">
        <SidebarContent />
      </aside>
    </>
  );
}
