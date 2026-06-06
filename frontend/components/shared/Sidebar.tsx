"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/stories", label: "Stories", icon: "📖" },
  { href: "/characters", label: "Characters", icon: "👤" },
  { href: "/story-bible", label: "Story Bible", icon: "📜" },
  { href: "/timeline", label: "Timeline", icon: "⏱️" },
  { href: "/continuity", label: "Continuity", icon: "✅" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-gray-800 bg-gray-950/50 backdrop-blur-xl">
      {/* Logo */}
      <div className="flex items-center gap-3 border-b border-gray-800 px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 text-lg font-bold">
          S
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight gradient-text">Story Co-Writer</h1>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">AI Agent</p>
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
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-violet-600/20 text-violet-400 border border-violet-500/30"
                  : "text-gray-400 hover:bg-gray-800/50 hover:text-gray-200"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-800 px-6 py-4">
        <p className="text-[10px] text-gray-600 uppercase tracking-widest">
          Gemini 2.5 Flash • RAG • pgvector
        </p>
      </div>
    </aside>
  );
}
