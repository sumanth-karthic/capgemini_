"use client";

import { useEffect, useState } from "react";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { getStories, getContinuityReports } from "@/lib/api";
import type { Story, ContinuityReport } from "@/lib/types";

function ScoreCard({ label, score, color }: { label: string; score: number; color: string }) {
  return (
    <div className="glass-card p-5 text-center">
      <p className="text-3xl font-bold text-white mb-1">{score}</p>
      <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-3">{label}</p>
      <div className="h-2 rounded-full bg-gray-800 overflow-hidden">
        <div
          className={`h-full rounded-full animate-fill ${color}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export default function ContinuityPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<number>(0);
  const [reports, setReports] = useState<ContinuityReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStories()
      .then((s) => { setStories(s); if (s.length > 0) setSelectedStory(s[0].id); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStory) return;
    setLoading(true);
    getContinuityReports(selectedStory)
      .then(setReports)
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, [selectedStory]);

  const latestReport = reports[0];

  const avgScores = reports.length > 0
    ? {
        character: Math.round(reports.reduce((a, r) => a + r.character_score, 0) / reports.length),
        timeline: Math.round(reports.reduce((a, r) => a + r.timeline_score, 0) / reports.length),
        world_rule: Math.round(reports.reduce((a, r) => a + r.world_rule_score, 0) / reports.length),
        overall: Math.round(reports.reduce((a, r) => a + r.overall_score, 0) / reports.length),
      }
    : { character: 0, timeline: 0, world_rule: 0, overall: 0 };

  return (
    <div className="animate-fade-in">
      <Header
        title="Continuity Dashboard"
        subtitle="Track story consistency and detect issues"
        action={
          <select value={selectedStory} onChange={(e) => setSelectedStory(Number(e.target.value))}
            className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
            {stories.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        }
      />

      {loading ? <LoadingSpinner /> : (
        <>
          {/* Score Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <ScoreCard label="Character Score" score={avgScores.character} color="bg-gradient-to-r from-violet-600 to-violet-400" />
            <ScoreCard label="Timeline Score" score={avgScores.timeline} color="bg-gradient-to-r from-cyan-600 to-cyan-400" />
            <ScoreCard label="World Rule Score" score={avgScores.world_rule} color="bg-gradient-to-r from-amber-600 to-amber-400" />
            <ScoreCard label="Overall Score" score={avgScores.overall} color="bg-gradient-to-r from-emerald-600 to-emerald-400" />
          </div>

          {/* Latest Report Details */}
          {latestReport && (
            <div className="glass-card p-6 mb-6">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Latest Report</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <p className={`text-2xl font-bold ${latestReport.character_score >= 80 ? "text-emerald-400" : latestReport.character_score >= 60 ? "text-amber-400" : "text-red-400"}`}>
                    {latestReport.character_score}%
                  </p>
                  <p className="text-[10px] text-gray-500 uppercase">Characters</p>
                </div>
                <div className="text-center">
                  <p className={`text-2xl font-bold ${latestReport.timeline_score >= 80 ? "text-emerald-400" : latestReport.timeline_score >= 60 ? "text-amber-400" : "text-red-400"}`}>
                    {latestReport.timeline_score}%
                  </p>
                  <p className="text-[10px] text-gray-500 uppercase">Timeline</p>
                </div>
                <div className="text-center">
                  <p className={`text-2xl font-bold ${latestReport.world_rule_score >= 80 ? "text-emerald-400" : latestReport.world_rule_score >= 60 ? "text-amber-400" : "text-red-400"}`}>
                    {latestReport.world_rule_score}%
                  </p>
                  <p className="text-[10px] text-gray-500 uppercase">World Rules</p>
                </div>
                <div className="text-center">
                  <p className={`text-2xl font-bold ${latestReport.overall_score >= 80 ? "text-emerald-400" : latestReport.overall_score >= 60 ? "text-amber-400" : "text-red-400"}`}>
                    {latestReport.overall_score}%
                  </p>
                  <p className="text-[10px] text-gray-500 uppercase">Overall</p>
                </div>
              </div>

              {/* Issues and Suggestions from report JSONB */}
              {latestReport.report && (
                <>
                  {Array.isArray(latestReport.report.issues) && latestReport.report.issues.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-xs text-red-400 font-medium mb-2">⚠️ Issues Detected</h4>
                      <div className="space-y-1">
                        {(latestReport.report.issues as string[]).map((issue: string, i: number) => (
                          <div key={i} className="flex items-start gap-2 rounded bg-red-500/5 px-3 py-2 border-l-2 border-red-500">
                            <p className="text-xs text-gray-300">{issue}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {Array.isArray(latestReport.report.suggestions) && latestReport.report.suggestions.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-xs text-amber-400 font-medium mb-2">💡 Suggestions</h4>
                      <div className="space-y-1">
                        {(latestReport.report.suggestions as string[]).map((s: string, i: number) => (
                          <div key={i} className="flex items-start gap-2 rounded bg-amber-500/5 px-3 py-2 border-l-2 border-amber-500">
                            <p className="text-xs text-gray-300">{s}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Report History */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
              Report History ({reports.length})
            </h3>
            {reports.length > 0 ? (
              <div className="space-y-2">
                {reports.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg bg-gray-800/50 px-4 py-3">
                    <div className="flex items-center gap-4">
                      <span className={`h-2.5 w-2.5 rounded-full ${r.overall_score >= 80 ? "bg-emerald-400" : r.overall_score >= 60 ? "bg-amber-400" : "bg-red-400"}`} />
                      <div>
                        <p className="text-sm text-white font-medium">Score: {r.overall_score}%</p>
                        <p className="text-[10px] text-gray-500">
                          Char: {r.character_score} | Timeline: {r.timeline_score} | Rules: {r.world_rule_score}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">{new Date(r.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-4xl mb-3">✅</p>
                <p className="text-gray-400">No continuity reports yet. Generate a story to trigger a check!</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
