"use client";

import { useEffect, useState } from "react";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import DeleteConfirmModal from "@/components/shared/DeleteConfirmModal";
import { getStories, getTimeline, createTimelineEvent, updateTimelineEvent, deleteTimelineEvent } from "@/lib/api";
import type { Story, TimelineEvent, TimelineEventCreateInput } from "@/lib/types";

const EMPTY_FORM: TimelineEventCreateInput = {
  story_id: 0, event_title: "", event_description: "", event_order: 0,
};

export default function TimelinePage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<number>(0);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<TimelineEventCreateInput>({ ...EMPTY_FORM });

  // Edit mode
  const [editingEventId, setEditingEventId] = useState<number | null>(null);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<TimelineEvent | null>(null);

  useEffect(() => {
    getStories()
      .then((s) => { setStories(s); if (s.length > 0) setSelectedStory(s[0].id); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStory) return;
    setLoading(true);
    getTimeline(selectedStory)
      .then(setTimeline)
      .catch(() => setTimeline([]))
      .finally(() => setLoading(false));
  }, [selectedStory]);

  const handleCreate = async () => {
    if (!form.event_title.trim()) return;
    try {
      if (editingEventId !== null) {
        const updated = await updateTimelineEvent(editingEventId, {
          event_title: form.event_title,
          event_description: form.event_description,
          event_order: form.event_order,
        });
        setTimeline(
          timeline.map((e) => (e.id === editingEventId ? updated : e))
            .sort((a, b) => a.event_order - b.event_order)
        );
      } else {
        const event = await createTimelineEvent({
          ...form,
          story_id: selectedStory,
          event_order: form.event_order || timeline.length + 1,
        });
        setTimeline([...timeline, event].sort((a, b) => a.event_order - b.event_order));
      }
      setShowForm(false);
      setEditingEventId(null);
      setForm({ ...EMPTY_FORM });
    } catch { alert(editingEventId ? "Failed to update event" : "Failed to create event"); }
  };

  const handleEdit = (event: TimelineEvent) => {
    setForm({
      story_id: event.story_id,
      event_title: event.event_title,
      event_description: event.event_description || "",
      event_order: event.event_order,
    });
    setEditingEventId(event.id);
    setShowForm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteTimelineEvent(deleteTarget.id);
      setTimeline(timeline.filter((e) => e.id !== deleteTarget.id));
    } catch { alert("Failed to delete event"); }
    finally { setDeleteTarget(null); }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingEventId(null);
    setForm({ ...EMPTY_FORM });
  };

  return (
    <div className="animate-fade-in">
      <Header
        title="Timeline"
        subtitle="Track story events chronologically"
        action={
          <div className="flex gap-3 items-center">
            <select value={selectedStory} onChange={(e) => setSelectedStory(Number(e.target.value))}
              className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none">
              {stories.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
            <button onClick={() => showForm ? handleCancelForm() : setShowForm(true)}
              className="rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity">
              {showForm ? "Cancel" : "+ Add Event"}
            </button>
          </div>
        }
      />

      {showForm && (
        <div className="glass-card p-6 mb-8 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Event Title</label>
              <input type="text" value={form.event_title} onChange={(e) => setForm({ ...form, event_title: e.target.value })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                placeholder="What happened?" />
            </div>
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Order</label>
              <input type="number" value={form.event_order || ""} onChange={(e) => setForm({ ...form, event_order: Number(e.target.value) })}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
                placeholder={String(timeline.length + 1)} />
            </div>
            <div className="flex items-end">
              <button onClick={handleCreate} disabled={!form.event_title.trim()}
                className="rounded-lg bg-violet-600 px-6 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50 transition-all">
                {editingEventId ? "Update Event" : "Add Event"}
              </button>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Description</label>
              <textarea value={form.event_description || ""} onChange={(e) => setForm({ ...form, event_description: e.target.value })}
                rows={2} className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none resize-none"
                placeholder="Describe the event..." />
            </div>
          </div>
        </div>
      )}

      {loading ? <LoadingSpinner /> : (
        <div className="glass-card p-6">
          {timeline.length > 0 ? (
            <div className="relative pl-8">
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-violet-600 via-cyan-500 to-emerald-500" />
              {timeline.map((event, i) => (
                <div key={event.id} className="relative mb-6 group">
                  <div className="absolute -left-5 top-2 h-4 w-4 rounded-full border-2 border-violet-500 bg-gray-950 group-hover:bg-violet-500 transition-colors" />
                  <div className="rounded-lg bg-gray-800/50 p-4 hover:bg-gray-800 transition-colors">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] text-violet-400 font-bold uppercase tracking-wider">Event {event.event_order}</span>
                        <h3 className="text-sm font-semibold text-white mt-0.5">{event.event_title}</h3>
                        {event.event_description && (
                          <p className="text-xs text-gray-400 mt-1">{event.event_description}</p>
                        )}
                      </div>
                      {/* Edit / Delete Buttons */}
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => handleEdit(event)}
                          className="h-7 w-7 rounded-md flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/80 transition-all text-xs"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => setDeleteTarget(event)}
                          className="h-7 w-7 rounded-md flex items-center justify-center text-gray-400 hover:text-red-400 hover:bg-gray-700/80 transition-all text-xs"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">⏱️</p>
              <p className="text-gray-400">No timeline events yet. Add events to track your story&apos;s chronology!</p>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        itemName="Event"
      />
    </div>
  );
}
