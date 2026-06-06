"use client";

import { useEffect, useState } from "react";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { getStories, createStory } from "@/lib/api";
import type { Story, StoryCreateInput } from "@/lib/types";
import Link from "next/link";

const GENRES = ["Fantasy", "Sci-Fi", "Mystery", "Romance", "Horror", "Thriller", "Historical Fiction"];
const TONES = ["Dark", "Light", "Serious", "Humorous", "Epic", "Intimate"];
const POVS = ["First Person", "Third Person", "Third Person Omniscient", "Second Person"];

export default function StoriesPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<StoryCreateInput>({
    title: "", genre: "Fantasy", tone: "Serious", pov: "Third Person",
    creativity_level: 5, synopsis: "", setting: "",
  });

  useEffect(() => {
    getStories()
      .then(setStories)
      .catch(() => setStories([]))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async () => {
    if (!form.title.trim()) return;
    setCreating(true);
    try {
      const story = await createStory(form);
      setStories([story, ...stories]);
      setShowForm(false);
      setForm({ title: "", genre: "Fantasy", tone: "Serious", pov: "Third Person", creativity_level: 5, synopsis: "", setting: "" });
    } catch (e) {
      alert("Failed to create story");
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="animate-fade-in">
      <Header
        title="Stories"
        subtitle="Create and manage your stories"
        action={
          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            {showForm ? "Cancel" : "+ New Story"}
          </button>
        }
      />

      {/* Create Story Form */}
      {showForm && (
        <div className="glass-card p-6 mb-8 animate-fade-in">
          <h3 className="text-lg font-semibold text-white mb-4">Create New Story</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Title</label>
              <input
                type="text" value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                placeholder="Enter story title..."
              />
            </div>

            {/* Director Controls */}
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Genre</label>
              <select
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Tone</label>
              <select
                value={form.tone}
                onChange={(e) => setForm({ ...form, tone: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">POV</label>
              <select
                value={form.pov}
                onChange={(e) => setForm({ ...form, pov: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {POVS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">
                Creativity Level: {form.creativity_level}
              </label>
              <input
                type="range" min="1" max="10" value={form.creativity_level}
                onChange={(e) => setForm({ ...form, creativity_level: Number(e.target.value) })}
                className="w-full accent-violet-500"
              />
              <div className="flex justify-between text-[10px] text-gray-500">
                <span>Conservative</span><span>Creative</span>
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Synopsis</label>
              <textarea
                value={form.synopsis || ""}
                onChange={(e) => setForm({ ...form, synopsis: e.target.value })}
                rows={3}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none"
                placeholder="Brief synopsis of your story..."
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Setting</label>
              <input
                type="text" value={form.setting || ""}
                onChange={(e) => setForm({ ...form, setting: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                placeholder="Where does the story take place?"
              />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button
                onClick={handleCreate}
                disabled={creating || !form.title.trim()}
                className="rounded-lg bg-violet-600 px-6 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50 transition-all"
              >
                {creating ? "Creating..." : "Create Story"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Story Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stories.map((story) => (
          <Link key={story.id} href={`/stories/${story.id}`}>
            <div className="glass-card p-5 hover:border-violet-500/40 transition-all duration-300 cursor-pointer group">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-white group-hover:text-violet-400 transition-colors">
                  {story.title}
                </h3>
                <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase font-medium ${
                  story.status === "active" ? "bg-emerald-500/20 text-emerald-400" : "bg-gray-700 text-gray-400"
                }`}>
                  {story.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2 mb-4">{story.synopsis || "No synopsis"}</p>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-400">{story.genre}</span>
                <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-400">{story.tone}</span>
                <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-400">{story.pov}</span>
                <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-400">🎨 {story.creativity_level}/10</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {stories.length === 0 && (
        <div className="glass-card p-12 text-center">
          <p className="text-4xl mb-3">📖</p>
          <p className="text-gray-400">No stories yet. Click &quot;+ New Story&quot; to begin your first adventure!</p>
        </div>
      )}
    </div>
  );
}
