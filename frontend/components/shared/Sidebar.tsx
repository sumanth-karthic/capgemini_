"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import Image from "next/image";

import { BarChart3, BookOpen, Users, ScrollText, Clock, CheckCircle, Settings } from "lucide-react";

const navItems = [
  { href: "/stories", label: "Stories", icon: BookOpen },
  { href: "/characters", label: "Characters", icon: Users },
  { href: "/story-bible", label: "Story Bible", icon: ScrollText },
  { href: "/timeline", label: "Timeline", icon: Clock },
  { href: "/continuity", label: "Continuity", icon: CheckCircle },
  { href: "/", label: "Dashboard", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-gray-800 bg-gray-950/50 backdrop-blur-xl">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-gray-800 px-6 py-5">
        <Image src="/logo.png" alt="StoryVerse AI Logo" width={36} height={36} className="h-9 w-9 rounded-lg object-contain bg-gray-900" />
        <div>
          <h1 className="text-base font-bold tracking-tight gradient-text">StoryVerse AI</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-gray-800/80 text-gray-100 shadow-sm border border-gray-700/50"
                  : "text-gray-400 hover:bg-gray-800/50 hover:text-gray-200"
              }`}
            >
              <item.icon className={`h-[18px] w-[18px] ${isActive ? "text-violet-400" : "text-gray-500"}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-800 p-3">
        <button
          onClick={async () => {
            try {
              const { logout } = await import("@/lib/api");
              await logout();
              window.location.href = "/login";
            } catch (err) {
              console.error("Logout failed", err);
            }
          }}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-all duration-150"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          Logout
        </button>
      </div>
    </aside>
  );
}
