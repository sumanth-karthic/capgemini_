"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { getStory, getChapters, getCharacters, getTimeline, generateStory, chatWithStory } from "@/lib/api";
import type { Story, Chapter, Character, TimelineEvent, GenerationResponse } from "@/lib/types";

export default function StoryDetailPage() {
  const params = useParams();
  const storyId = Number(params.id);

  const [story, setStory] = useState<Story | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // AI Co-Writer state
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: string; content: string }[]>([]);
  const [lastResult, setLastResult] = useState<GenerationResponse | null>(null);

  useEffect(() => {
    Promise.all([
      getStory(storyId),
      getChapters(storyId),
      getCharacters(storyId),
      getTimeline(storyId),
    ])
      .then(([s, ch, c, t]) => {
        setStory(s);
        setChapters(ch);
        setCharacters(c);
        setTimeline(t);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [storyId]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setChatMessages((prev) => [...prev, { role: "user", content: prompt }]);
    try {
      const result = await generateStory({ story_id: storyId, prompt, auto_save: true });
      setLastResult(result);
      setChatMessages((prev) => [...prev, { role: "assistant", content: result.content }]);
      // Refresh chapters
      const updatedChapters = await getChapters(storyId);
      setChapters(updatedChapters);
    } catch (e) {
      setChatMessages((prev) => [...prev, { role: "assistant", content: "Error generating content. Please try again." }]);
    } finally {
      setGenerating(false);
      setPrompt("");
    }
  };

  const handleChat = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    setChatMessages((prev) => [...prev, { role: "user", content: prompt }]);
    try {
      const result = await chatWithStory({ story_id: storyId, message: prompt });
      setChatMessages((prev) => [...prev, { role: "assistant", content: result.content }]);
    } catch {
      setChatMessages((prev) => [...prev, { role: "assistant", content: "Error. Please try again." }]);
    } finally {
      setGenerating(false);
      setPrompt("");
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!story) return <div className="text-center text-gray-500 py-20">Story not found</div>;

  return (
    <div className="animate-fade-in">
      <Header title={story.title} subtitle={`${story.genre} • ${story.tone} • ${story.pov} • Creativity: ${story.creativity_level}/10`} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column — Story Info & Chapters */}
        <div className="lg:col-span-2 space-y-6">
          {/* Story Info */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Story Details</h3>
            <p className="text-sm text-gray-300 mb-2"><strong>Synopsis:</strong> {story.synopsis || "Not set"}</p>
            <p className="text-sm text-gray-300"><strong>Setting:</strong> {story.setting || "Not set"}</p>
            <div className="flex gap-2 mt-3">
              <span className="rounded-md bg-violet-500/10 px-2 py-0.5 text-xs text-violet-400">{story.genre}</span>
              <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-400">{story.tone}</span>
              <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-xs text-amber-400">{story.pov}</span>
            </div>
          </div>

          {/* Chapters */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Chapters ({chapters.length})
            </h3>
            {chapters.length > 0 ? (
              <div className="space-y-3">
                {chapters.map((ch) => (
                  <details key={ch.id} className="rounded-lg bg-gray-800/50 overflow-hidden">
                    <summary className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-800 transition-colors">
                      <span className="flex h-7 w-7 items-center justify-center rounded bg-violet-600/20 text-xs font-bold text-violet-400">
                        {ch.chapter_number}
                      </span>
                      <span className="text-sm font-medium text-gray-200">{ch.title || `Chapter ${ch.chapter_number}`}</span>
                    </summary>
                    <div className="px-4 pb-4">
                      {ch.summary && (
                        <div className="mb-2 rounded bg-violet-500/5 px-3 py-2 border-l-2 border-violet-500">
                          <p className="text-[10px] text-violet-400 uppercase tracking-wider mb-1">Summary</p>
                          <p className="text-xs text-gray-300">{ch.summary}</p>
                        </div>
                      )}
                      <p className="text-xs text-gray-400 whitespace-pre-wrap">{ch.content}</p>
                    </div>
                  </details>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No chapters yet. Use the AI Co-Writer to generate content!</p>
            )}
          </div>

          {/* Continuity Result */}
          {lastResult && lastResult.continuity_score && (
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Latest Continuity Check
              </h3>
              <div className={`rounded-lg px-4 py-3 ${lastResult.continuity_passed ? "bg-emerald-500/10 border border-emerald-500/30" : "bg-red-500/10 border border-red-500/30"}`}>
                <p className={`text-sm font-medium ${lastResult.continuity_passed ? "text-emerald-400" : "text-red-400"}`}>
                  {lastResult.continuity_passed ? "✅ Continuity Check Passed" : "⚠️ Continuity Issues Detected"}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                  {Object.entries(lastResult.continuity_score).map(([key, val]) => (
                    <div key={key} className="text-center">
                      <p className="text-lg font-bold text-white">{val}</p>
                      <p className="text-[10px] text-gray-500 uppercase">{key.replace("_", " ")}</p>
                    </div>
                  ))}
                </div>
              </div>
              {lastResult.issues.length > 0 && (
                <div className="mt-3 space-y-1">
                  <p className="text-xs text-red-400 font-medium">Issues:</p>
                  {lastResult.issues.map((issue, i) => (
                    <p key={i} className="text-xs text-gray-400">• {issue}</p>
                  ))}
                </div>
              )}
              {lastResult.suggestions.length > 0 && (
                <div className="mt-2 space-y-1">
                  <p className="text-xs text-amber-400 font-medium">Suggestions:</p>
                  {lastResult.suggestions.map((s, i) => (
                    <p key={i} className="text-xs text-gray-400">💡 {s}</p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column — AI Co-Writer */}
        <div className="space-y-6">
          {/* Characters sidebar */}
          <div className="glass-card p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Characters ({characters.length})</h3>
            {characters.map((c) => (
              <div key={c.id} className="flex items-center gap-2 py-1.5">
                <span className="h-6 w-6 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-[10px] font-bold text-white">
                  {c.name[0]}
                </span>
                <span className="text-xs text-gray-300">{c.name}</span>
                <span className="text-[10px] text-gray-600">({c.role})</span>
              </div>
            ))}
          </div>

          {/* Timeline sidebar */}
          <div className="glass-card p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Timeline ({timeline.length})</h3>
            {timeline.map((e) => (
              <div key={e.id} className="flex items-start gap-2 py-1.5 border-l-2 border-gray-700 pl-3 ml-1">
                <span className="text-[10px] text-violet-400 font-medium whitespace-nowrap">{e.event_order}.</span>
                <span className="text-xs text-gray-300">{e.event_title}</span>
              </div>
            ))}
          </div>

          {/* AI Chat */}
          <div className="glass-card p-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              🤖 AI Co-Writer
            </h3>

            {/* Chat Messages */}
            <div className="max-h-64 overflow-y-auto space-y-2 mb-3">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`rounded-lg px-3 py-2 text-xs ${
                  msg.role === "user"
                    ? "bg-violet-600/20 text-violet-200 ml-4"
                    : "bg-gray-800 text-gray-300 mr-4"
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content.substring(0, 500)}{msg.content.length > 500 ? "..." : ""}</p>
                </div>
              ))}
              {generating && (
                <div className="flex items-center gap-2 px-3 py-2">
                  <div className="h-2 w-2 animate-pulse rounded-full bg-violet-500" />
                  <span className="text-xs text-gray-500">Generating...</span>
                </div>
              )}
            </div>

            {/* Input */}
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none resize-none mb-2"
              placeholder="Describe the scene you want to generate..."
              onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) handleGenerate(); }}
            />
            <div className="flex gap-2">
              <button
                onClick={handleGenerate}
                disabled={generating || !prompt.trim()}
                className="flex-1 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 px-3 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50 transition-opacity"
              >
                ✨ Generate Story
              </button>
              <button
                onClick={handleChat}
                disabled={generating || !prompt.trim()}
                className="rounded-lg border border-gray-700 px-3 py-2 text-xs text-gray-300 hover:bg-gray-800 disabled:opacity-50 transition-colors"
              >
                💬 Chat
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
