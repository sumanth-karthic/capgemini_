"use client";

import { useEffect, useState } from "react";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { getCharacters, getStories, createCharacter } from "@/lib/api";
import type { Character, Story, CharacterCreateInput } from "@/lib/types";

export default function CharactersPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<CharacterCreateInput>({
    story_id: 0, name: "", role: "supporting", description: "", backstory: "", traits: [],
  });
  const [traitInput, setTraitInput] = useState("");

  useEffect(() => {
    Promise.all([getCharacters(), getStories()])
      .then(([c, s]) => { setCharacters(c); setStories(s); if (s.length > 0) setForm((f) => ({ ...f, story_id: s[0].id })); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const addTrait = () => {
    if (traitInput.trim()) {
      setForm({ ...form, traits: [...(form.traits || []), traitInput.trim()] });
      setTraitInput("");
    }
  };

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    setCreating(true);
    try {
      const char = await createCharacter(form);
      setCharacters([char, ...characters]);
      setShowForm(false);
      setForm({ story_id: form.story_id, name: "", role: "supporting", description: "", backstory: "", traits: [] });
    } catch { alert("Failed to create character"); }
    finally { setCreating(false); }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="animate-fade-in">
      <Header
        title="Characters"
        subtitle="Manage your story characters"
        action={
          <button onClick={() => setShowForm(!showForm)}
            className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity">
            {showForm ? "Cancel" : "+ New Character"}
          </button>
        }
      />

      {showForm && (
        <div className="glass-card p-6 mb-8 animate-fade-in">
          <h3 className="text-lg font-semibold text-white mb-4">Create Character</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Story</label>
              <select value={form.story_id} onChange={(e) => setForm({ ...form, story_id: Number(e.target.value) })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                {stories.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                placeholder="Character name" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Role</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
                <option value="protagonist">Protagonist</option>
                <option value="deuteragonist">Deuteragonist</option>
                <option value="antagonist">Antagonist</option>
                <option value="supporting">Supporting</option>
                <option value="minor">Minor</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Traits</label>
              <div className="flex gap-2">
                <input type="text" value={traitInput} onChange={(e) => setTraitInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTrait(); } }}
                  className="flex-1 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                  placeholder="Add trait..." />
                <button onClick={addTrait} className="rounded-lg bg-gray-700 px-3 py-2 text-xs text-white hover:bg-gray-600">+</button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {(form.traits || []).map((t, i) => (
                  <span key={i} className="rounded-full bg-violet-500/20 px-2 py-0.5 text-xs text-violet-400 cursor-pointer hover:bg-red-500/20 hover:text-red-400"
                    onClick={() => setForm({ ...form, traits: form.traits?.filter((_, j) => j !== i) })}>
                    {t} ×
                  </span>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Description</label>
              <textarea value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2} className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none"
                placeholder="Physical description and personality..." />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Backstory</label>
              <textarea value={form.backstory || ""} onChange={(e) => setForm({ ...form, backstory: e.target.value })}
                rows={2} className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none"
                placeholder="Character's background and history..." />
            </div>
            <div className="md:col-span-2 flex justify-end">
              <button onClick={handleCreate} disabled={creating || !form.name.trim()}
                className="rounded-lg bg-violet-600 px-6 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50 transition-all">
                {creating ? "Creating..." : "Create Character"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {characters.map((c) => (
          <div key={c.id} className="glass-card p-5 hover:border-violet-500/30 transition-all duration-300">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-lg font-bold text-white">
                {c.name[0]}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{c.name}</h3>
                <span className="text-[10px] text-gray-500 uppercase">{c.role}</span>
              </div>
            </div>
            <p className="text-xs text-gray-400 line-clamp-2 mb-3">{c.description || "No description"}</p>
            <div className="flex flex-wrap gap-1">
              {(c.traits || []).slice(0, 4).map((t, i) => (
                <span key={i} className="rounded-full bg-gray-800 px-2 py-0.5 text-[10px] text-gray-400">{t}</span>
              ))}
              {(c.traits || []).length > 4 && (
                <span className="rounded-full bg-gray-800 px-2 py-0.5 text-[10px] text-gray-500">+{c.traits.length - 4}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {characters.length === 0 && (
        <div className="glass-card p-12 text-center">
          <p className="text-4xl mb-3">👤</p>
          <p className="text-gray-400">No characters yet. Create one to begin building your story world!</p>
        </div>
      )}
    </div>
  );
}
