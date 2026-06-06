"use client";

import { useEffect, useState } from "react";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { getStories, getStoryBible, getCharacters, getWorldRules, getTimeline, updateStoryBible } from "@/lib/api";
import type { Story, StoryBibleEntry, Character, WorldRule, TimelineEvent } from "@/lib/types";

type TabId = "characters" | "world-rules" | "timeline" | "bible";

export default function StoryBiblePage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<TabId>("characters");
  const [loading, setLoading] = useState(true);

  const [characters, setCharacters] = useState<Character[]>([]);
  const [worldRules, setWorldRules] = useState<WorldRule[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [bible, setBible] = useState<StoryBibleEntry[]>([]);

  // Add bible entry form
  const [showAddBible, setShowAddBible] = useState(false);
  const [bibleForm, setBibleForm] = useState({ category: "characters", key: "", value: "" });

  useEffect(() => {
    getStories()
      .then((s) => { setStories(s); if (s.length > 0) setSelectedStory(s[0].id); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStory) return;
    setLoading(true);
    Promise.all([
      getCharacters(selectedStory),
      getWorldRules(selectedStory),
      getTimeline(selectedStory),
      getStoryBible(selectedStory),
    ])
      .then(([c, w, t, b]) => { setCharacters(c); setWorldRules(w); setTimeline(t); setBible(b); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedStory]);

  const handleAddBible = async () => {
    if (!bibleForm.key.trim() || !bibleForm.value.trim()) return;
    try {
      const entry = await updateStoryBible({ story_id: selectedStory, ...bibleForm });
      setBible([...bible, entry]);
      setShowAddBible(false);
      setBibleForm({ category: "characters", key: "", value: "" });
    } catch { alert("Failed to add entry"); }
  };

  const tabs: { id: TabId; label: string; icon: string; count: number }[] = [
    { id: "characters", label: "Characters", icon: "👤", count: characters.length },
    { id: "world-rules", label: "World Rules", icon: "🌍", count: worldRules.length },
    { id: "timeline", label: "Timeline", icon: "⏱️", count: timeline.length },
    { id: "bible", label: "Bible Entries", icon: "📜", count: bible.length },
  ];

  return (
    <div className="animate-fade-in">
      <Header title="Story Bible" subtitle="Complete reference for your story world" />

      {/* Story Selector */}
      <div className="mb-6">
        <select value={selectedStory} onChange={(e) => setSelectedStory(Number(e.target.value))}
          className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
          {stories.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 rounded-lg bg-gray-900 p-1 w-fit">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-xs font-medium transition-all ${
              activeTab === tab.id ? "bg-violet-600 text-white" : "text-gray-400 hover:text-white"
            }`}>
            <span>{tab.icon}</span> {tab.label}
            <span className="rounded-full bg-gray-700/50 px-1.5 py-0.5 text-[10px]">{tab.count}</span>
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="glass-card p-6">
          {/* Characters Tab */}
          {activeTab === "characters" && (
            <div className="space-y-3">
              {characters.map((c) => (
                <div key={c.id} className="flex items-start gap-4 rounded-lg bg-gray-800/50 p-4">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-lg font-bold text-white shrink-0">
                    {c.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{c.name} <span className="text-xs text-gray-500">({c.role})</span></p>
                    <p className="text-xs text-gray-400 mt-1">{c.description}</p>
                    {c.backstory && <p className="text-xs text-gray-500 mt-1 italic">{c.backstory}</p>}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {(c.traits || []).map((t, i) => (
                        <span key={i} className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-400">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {characters.length === 0 && <p className="text-sm text-gray-500 text-center py-8">No characters added yet.</p>}
            </div>
          )}

          {/* World Rules Tab */}
          {activeTab === "world-rules" && (
            <div className="space-y-3">
              {worldRules.map((r) => (
                <div key={r.id} className="rounded-lg bg-gray-800/50 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-400 uppercase">{r.category}</span>
                    <h4 className="text-sm font-semibold text-white">{r.rule_name}</h4>
                  </div>
                  <p className="text-xs text-gray-400">{r.rule_description}</p>
                </div>
              ))}
              {worldRules.length === 0 && <p className="text-sm text-gray-500 text-center py-8">No world rules defined yet.</p>}
            </div>
          )}

          {/* Timeline Tab */}
          {activeTab === "timeline" && (
            <div className="relative pl-6">
              <div className="absolute left-2.5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-violet-600 to-cyan-600" />
              {timeline.map((e) => (
                <div key={e.id} className="relative mb-4 pl-6">
                  <div className="absolute -left-3.5 top-1.5 h-3 w-3 rounded-full border-2 border-violet-500 bg-gray-950" />
                  <div className="rounded-lg bg-gray-800/50 p-3">
                    <p className="text-xs text-violet-400 font-medium">Event {e.event_order}</p>
                    <p className="text-sm font-semibold text-white mt-0.5">{e.event_title}</p>
                    {e.event_description && <p className="text-xs text-gray-400 mt-1">{e.event_description}</p>}
                  </div>
                </div>
              ))}
              {timeline.length === 0 && <p className="text-sm text-gray-500 text-center py-8">No timeline events yet.</p>}
            </div>
          )}

          {/* Bible Entries Tab */}
          {activeTab === "bible" && (
            <div>
              <div className="flex justify-end mb-4">
                <button onClick={() => setShowAddBible(!showAddBible)}
                  className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-700">
                  {showAddBible ? "Cancel" : "+ Add Entry"}
                </button>
              </div>
              {showAddBible && (
                <div className="mb-4 rounded-lg bg-gray-800/50 p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <select value={bibleForm.category} onChange={(e) => setBibleForm({ ...bibleForm, category: e.target.value })}
                      className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                      <option value="characters">Characters</option>
                      <option value="world">World</option>
                      <option value="timeline">Timeline</option>
                      <option value="plot">Plot</option>
                    </select>
                    <input type="text" value={bibleForm.key} onChange={(e) => setBibleForm({ ...bibleForm, key: e.target.value })}
                      className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none" placeholder="Key / Name" />
                  </div>
                  <textarea value={bibleForm.value} onChange={(e) => setBibleForm({ ...bibleForm, value: e.target.value })}
                    rows={2} className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none" placeholder="Description / Value" />
                  <button onClick={handleAddBible} className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-700">
                    Save Entry
                  </button>
                </div>
              )}
              <div className="space-y-2">
                {bible.map((b) => (
                  <div key={b.id} className="flex items-start gap-3 rounded-lg bg-gray-800/50 p-3">
                    <span className="shrink-0 rounded bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-400 uppercase">{b.category}</span>
                    <div>
                      <p className="text-sm font-medium text-white">{b.key}</p>
                      <p className="text-xs text-gray-400">{b.value}</p>
                    </div>
                  </div>
                ))}
                {bible.length === 0 && <p className="text-sm text-gray-500 text-center py-8">No bible entries yet.</p>}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
