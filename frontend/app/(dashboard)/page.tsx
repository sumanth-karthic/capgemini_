"use client";

import { useEffect, useState } from "react";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { getDashboardStats } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => setStats({ 
        total_stories: 0, total_characters: 0, total_chapters: 0, avg_continuity_score: 0, 
        character_consistency: 0, timeline_consistency: 0, world_rule_compliance: 0,
        total_issues: 0, critical_issues: 0, warnings: 0,
        recent_chapters: [] 
      }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner size="lg" />;

  const statCards = [
    { label: "Total Stories", value: stats?.total_stories ?? 0, icon: "📖", color: "from-violet-600 to-purple-600" },
    { label: "Total Characters", value: stats?.total_characters ?? 0, icon: "👤", color: "from-cyan-600 to-blue-600" },
    { label: "Total Chapters", value: stats?.total_chapters ?? 0, icon: "📝", color: "from-emerald-600 to-green-600" },
    { label: "Avg. Continuity Score", value: stats?.avg_continuity_score ?? 0, icon: "✅", color: "from-amber-600 to-orange-600", suffix: "%" },
  ];

  return (
    <div className="animate-fade-in">
      <Header title="Dashboard" subtitle="Overview of your story writing workspace" />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="glass-card p-5 hover:border-violet-500/30 transition-all duration-300">
            <div className="flex items-center justify-between">
              <span className="text-2xl">{card.icon}</span>
              <div className={`h-2 w-2 rounded-full bg-gradient-to-r ${card.color}`} />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {card.value}{card.suffix || ""}
            </p>
            <p className="mt-1 text-xs text-gray-400 uppercase tracking-wider">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Continuity Health */}
      <div className="glass-card p-6 mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Continuity Health</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-300 font-medium">Character Consistency</span>
                <span className="text-emerald-400 font-bold">{stats?.character_consistency ?? 0}%</span>
              </div>
              <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${stats?.character_consistency ?? 0}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-300 font-medium">Timeline Consistency</span>
                <span className="text-blue-400 font-bold">{stats?.timeline_consistency ?? 0}%</span>
              </div>
              <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${stats?.timeline_consistency ?? 0}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-300 font-medium">World Rule Compliance</span>
                <span className="text-purple-400 font-bold">{stats?.world_rule_compliance ?? 0}%</span>
              </div>
              <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 rounded-full" style={{ width: `${stats?.world_rule_compliance ?? 0}%` }} />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 items-center">
             <div className="rounded-xl bg-gray-800/40 p-5 text-center border border-gray-700/50">
               <p className="text-3xl font-bold text-white">{stats?.total_issues ?? 0}</p>
               <p className="text-[10px] text-gray-400 uppercase tracking-wider mt-2 font-semibold">Total Issues</p>
             </div>
             <div className="rounded-xl bg-red-900/10 p-5 text-center border border-red-500/20">
               <p className="text-3xl font-bold text-red-400">{stats?.critical_issues ?? 0}</p>
               <p className="text-[10px] text-red-500 uppercase tracking-wider mt-2 font-semibold">Critical</p>
             </div>
             <div className="rounded-xl bg-amber-900/10 p-5 text-center border border-amber-500/20">
               <p className="text-3xl font-bold text-amber-400">{stats?.warnings ?? 0}</p>
               <p className="text-[10px] text-amber-500 uppercase tracking-wider mt-2 font-semibold">Warnings</p>
             </div>
          </div>
        </div>
      </div>

      {/* Continuity Health */}
      <div className="glass-card p-6 mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Continuity Health</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Consistency Scores</h3>
            <div className="flex justify-between items-center bg-gray-800/50 p-3 rounded-lg hover:bg-gray-800 transition-colors">
              <span className="text-sm text-gray-300">Character Consistency</span>
              <span className="text-lg text-emerald-400 font-bold">{stats?.character_consistency ?? 0}%</span>
            </div>
            <div className="flex justify-between items-center bg-gray-800/50 p-3 rounded-lg hover:bg-gray-800 transition-colors">
              <span className="text-sm text-gray-300">Timeline Consistency</span>
              <span className="text-lg text-emerald-400 font-bold">{stats?.timeline_consistency ?? 0}%</span>
            </div>
            <div className="flex justify-between items-center bg-gray-800/50 p-3 rounded-lg hover:bg-gray-800 transition-colors">
              <span className="text-sm text-gray-300">World Rule Compliance</span>
              <span className="text-lg text-emerald-400 font-bold">{stats?.world_rule_compliance ?? 0}%</span>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Issue Tracking</h3>
            <div className="flex justify-between items-center bg-gray-800/50 p-3 rounded-lg hover:bg-gray-800 transition-colors">
              <span className="text-sm text-gray-300">Total Issues</span>
              <span className="text-lg text-white font-bold">{stats?.total_issues ?? 0}</span>
            </div>
            <div className="flex justify-between items-center bg-red-500/10 border border-red-500/20 p-3 rounded-lg">
              <span className="text-sm text-red-400">Critical Issues</span>
              <span className="text-lg text-red-400 font-bold">{stats?.critical_issues ?? 0}</span>
            </div>
            <div className="flex justify-between items-center bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg">
              <span className="text-sm text-amber-400">Warnings</span>
              <span className="text-lg text-amber-400 font-bold">{stats?.warnings ?? 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Chapters */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Recent Chapters</h2>
        {stats?.recent_chapters && stats.recent_chapters.length > 0 ? (
          <div className="space-y-3">
            {stats.recent_chapters.map((ch) => (
              <div key={ch.id} className="flex items-center justify-between rounded-lg bg-gray-800/50 px-4 py-3 hover:bg-gray-800 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600/20 text-sm font-bold text-violet-400">
                    {ch.chapter_number}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-200">{ch.title || `Chapter ${ch.chapter_number}`}</p>
                    <p className="text-xs text-gray-500 line-clamp-1">{ch.summary || "No summary"}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">
                  {ch.created_at ? new Date(ch.created_at).toLocaleDateString() : ""}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-700 p-8 text-center">
            <p className="text-gray-500">No chapters yet. Create a story and start writing!</p>
          </div>
        )}
      </div>
    </div>
  );
}
