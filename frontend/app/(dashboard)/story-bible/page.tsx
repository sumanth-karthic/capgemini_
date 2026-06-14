"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import DeleteConfirmModal from "@/components/shared/DeleteConfirmModal";
import { getStories, getStoryBible, updateStoryBible, updateStoryBibleEntry, deleteStoryBibleEntry } from "@/lib/api";
import type { Story, StoryBibleEntry } from "@/lib/types";

export default function StoryBiblePage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<number>(0);
  const [bible, setBible] = useState<StoryBibleEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [showAddBible, setShowAddBible] = useState(false);
  const [bibleForm, setBibleForm] = useState({ category: "world_rule", key: "", value: "" });
  const [creating, setCreating] = useState(false);

  // Edit mode
  const [editingEntryId, setEditingEntryId] = useState<number | null>(null);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<StoryBibleEntry | null>(null);

  // Ref for scrolling to form
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getStories()
      .then((s) => {
        setStories(s);
        if (s.length > 0) setSelectedStory(s[0].id);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStory) return;
    setLoading(true);
    getStoryBible(selectedStory)
      .then((b) => setBible(b))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedStory]);

  const handleAddBible = async () => {
    if (!bibleForm.key.trim() || !bibleForm.value.trim()) return;
    setCreating(true);
    try {
      if (editingEntryId !== null) {
        const updated = await updateStoryBibleEntry(editingEntryId, bibleForm);
        setBible(bible.map((e) => (e.id === editingEntryId ? updated : e)));
      } else {
        const entry = await updateStoryBible({ story_id: selectedStory, ...bibleForm });
        setBible([entry, ...bible]);
      }
      setShowAddBible(false);
      setEditingEntryId(null);
      setBibleForm({ category: "world_rule", key: "", value: "" });
    } catch {
      alert(editingEntryId ? "Failed to update entry" : "Failed to add entry");
    } finally {
      setCreating(false);
    }
  };

  const handleEdit = (entry: StoryBibleEntry) => {
    setBibleForm({
      category: entry.category,
      key: entry.key,
      value: entry.value,
    });
    setEditingEntryId(entry.id);
    setShowAddBible(true);
    // Scroll to form after a tick
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteStoryBibleEntry(deleteTarget.id);
      setBible(bible.filter((e) => e.id !== deleteTarget.id));
    } catch {
      alert("Failed to delete entry");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleCancelForm = () => {
    setShowAddBible(false);
    setEditingEntryId(null);
    setBibleForm({ category: "world_rule", key: "", value: "" });
  };

  const filteredBible = useMemo(() => {
    return bible.filter((entry) => {
      const matchesSearch =
        entry.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.value.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "World Rules" && entry.category === "world_rule") ||
        (activeFilter === "Locations" && entry.category === "location") ||
        (activeFilter === "Organizations" && entry.category === "organization") ||
        (activeFilter === "Plot Notes" && entry.category === "plot_note");

      return matchesSearch && matchesFilter;
    });
  }, [bible, searchQuery, activeFilter]);

  const stats = {
    world_rule: bible.filter((e) => e.category === "world_rule").length,
    location: bible.filter((e) => e.category === "location").length,
    organization: bible.filter((e) => e.category === "organization").length,
    plot_note: bible.filter((e) => e.category === "plot_note").length,
  };

  const getPlaceholder = (category: string) => {
    switch (category) {
      case "world_rule":
        return {
          title: "Only royal blood can use Ember Magic",
          desc: "Individuals without Ember lineage cannot safely wield Ember Fragments.",
        };
      case "location":
        return {
          title: "Ember Citadel",
          desc: "Capital city of the Ember Kingdom built around an ancient volcanic forge.",
        };
      case "organization":
        return {
          title: "Iron Legion",
          desc: "A military faction seeking control of all Ember Fragments.",
        };
      case "plot_note":
        return {
          title: "Aren's Secret",
          desc: "Aren is the final living descendant of the Ember Kings.",
        };
      default:
        return { title: "Title / Name", desc: "Description" };
    }
  };

  const placeholder = getPlaceholder(bibleForm.category);

  if (loading && stories.length === 0) return <LoadingSpinner size="lg" />;

  return (
    <div className="animate-fade-in">
      <Header
        title="Story Bible"
        subtitle="Maintain important story knowledge including world rules, locations, organizations, and plot notes to support AI generation and continuity checking."
        action={
          <button
            onClick={() => showAddBible ? handleCancelForm() : setShowAddBible(true)}
            className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            {showAddBible ? "Cancel" : "+ New Entry"}
          </button>
        }
      />

      {/* Top Bar: Selector & Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <select
          value={selectedStory}
          onChange={(e) => setSelectedStory(Number(e.target.value))}
          className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
        >
          {stories.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>

        <div className="flex-1 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Story Bible..."
            className="w-full rounded-lg border border-gray-700 bg-gray-800 pl-10 pr-4 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
          />
          <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-4 rounded-xl flex flex-col justify-center border border-gray-800">
          <span className="text-2xl font-bold text-violet-400">{stats.world_rule}</span>
          <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">World Rules</span>
        </div>
        <div className="glass-card p-4 rounded-xl flex flex-col justify-center border border-gray-800">
          <span className="text-2xl font-bold text-cyan-400">{stats.location}</span>
          <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Locations</span>
        </div>
        <div className="glass-card p-4 rounded-xl flex flex-col justify-center border border-gray-800">
          <span className="text-2xl font-bold text-emerald-400">{stats.organization}</span>
          <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Organizations</span>
        </div>
        <div className="glass-card p-4 rounded-xl flex flex-col justify-center border border-gray-800">
          <span className="text-2xl font-bold text-amber-400">{stats.plot_note}</span>
          <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Plot Notes</span>
        </div>
      </div>

      {/* Add / Edit Entry Form */}
      {showAddBible && (
        <div ref={formRef} className="glass-card p-6 mb-8 animate-fade-in border border-violet-500/30">
          <h3 className="text-lg font-semibold text-white mb-4">
            {editingEntryId ? "Edit Entry" : "Create New Entry"}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Category</label>
              <select
                value={bibleForm.category}
                onChange={(e) => setBibleForm({ ...bibleForm, category: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="world_rule">World Rule</option>
                <option value="location">Location</option>
                <option value="organization">Organization</option>
                <option value="plot_note">Plot Note</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Title</label>
              <input
                type="text"
                value={bibleForm.key}
                onChange={(e) => setBibleForm({ ...bibleForm, key: e.target.value })}
                placeholder={placeholder.title}
                className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Description</label>
              <textarea
                value={bibleForm.value}
                onChange={(e) => setBibleForm({ ...bibleForm, value: e.target.value })}
                rows={3}
                placeholder={placeholder.desc}
                className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none"
              />
            </div>
            <div className="md:col-span-3 flex justify-end">
              <button
                onClick={handleAddBible}
                disabled={creating || !bibleForm.key.trim()}
                className="rounded-lg bg-violet-600 px-6 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50 transition-all"
              >
                {creating
                  ? (editingEntryId ? "Saving..." : "Saving...")
                  : (editingEntryId ? "Save Changes" : "Save Entry")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["All", "World Rules", "Locations", "Organizations", "Plot Notes"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeFilter === tab
                ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content List */}
      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBible.map((entry) => (
            <div key={entry.id} className="glass-card p-5 hover:border-violet-500/30 transition-all duration-300">
              <div className="flex items-center justify-between mb-3">
                <span className="rounded bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-400 uppercase font-semibold">
                  {entry.category.replace("_", " ")}
                </span>
                <span className="text-[10px] text-gray-500">
                  {new Date(entry.created_at).toLocaleDateString()}
                </span>
              </div>
              <h4 className="text-sm font-semibold text-white mb-2">{entry.key}</h4>
              <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">{entry.value}</p>
              
              <div className="mt-4 pt-4 border-t border-gray-800 flex justify-end gap-3 opacity-50 hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleEdit(entry)}
                  className="text-xs text-gray-400 hover:text-white transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeleteTarget(entry)}
                  className="text-xs text-gray-400 hover:text-red-400 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredBible.length === 0 && (
        <div className="glass-card p-12 text-center mt-8">
          <p className="text-4xl mb-3">📚</p>
          <p className="text-gray-400">No knowledge entries found. Add some lore to your Story Bible!</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        itemName="Entry"
      />
    </div>
  );
}
