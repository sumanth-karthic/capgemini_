"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Header from "@/components/shared/Header";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { getStory, getChapters, getCharacters, getTimeline, generateStory, chatWithStory } from "@/lib/api";
import type { Story, Chapter, Character, TimelineEvent, GenerationResponse } from "@/lib/types";
import { motion } from "framer-motion";
import { Send, MessageSquare, Sparkles, BookOpen, Clock, Users, ChevronRight, ChevronDown, CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react";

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
      if (result.continuity_passed && result.content) {
        setChatMessages((prev) => [...prev, { role: "assistant", content: result.content! }]);
        // Refresh chapters
        const updatedChapters = await getChapters(storyId);
        setChapters(updatedChapters);
      }
    } catch (e: any) {
      setChatMessages((prev) => [...prev, { role: "assistant", content: e.message || "Error generating content. Please try again." }]);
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
      setChatMessages((prev) => [...prev, { role: "assistant", content: result.content || "" }]);
    } catch (e: any) {
      setChatMessages((prev) => [...prev, { role: "assistant", content: e.message || "Error. Please try again." }]);
    } finally {
      setGenerating(false);
      setPrompt("");
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!story) return <div className="text-center text-gray-500 py-20">Story not found</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="animate-fade-in">
      <Header title={story.title} subtitle={`${story.genre} • ${story.tone} • ${story.pov} • Creativity: ${story.creativity_level}/10`} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column — Story Info & Chapters */}
        <div className="xl:col-span-2 space-y-6">
          {/* Story Info */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Story Details</h3>
            <p className="text-sm text-gray-300 mb-2"><strong>Synopsis:</strong> {story.synopsis || "Not set"}</p>
            <p className="text-sm text-gray-300"><strong>Setting:</strong> {story.setting || "Not set"}</p>
            <div className="flex gap-2 mt-3">
              <span className="rounded-md bg-violet-500/10 px-2 py-0.5 text-xs text-violet-400">{story.genre}</span>
              <span className="rounded-md bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-400">{story.tone}</span>
              <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-xs text-amber-400">{story.pov}</span>
            </div>
          </motion.div>

          {/* Chapters */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6">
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
          </motion.div>

          {/* Continuity Result */}
          {lastResult && lastResult.continuity_score && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Latest Continuity Check
              </h3>
              <div className={`rounded-lg px-4 py-3 ${lastResult.continuity_passed ? "bg-emerald-500/10 border border-emerald-500/30" : "bg-red-500/10 border border-red-500/30"}`}>
                <p className={`text-sm font-medium ${lastResult.continuity_passed ? "text-emerald-400" : "text-red-400"}`}>
                  {lastResult.continuity_passed ? "✅ Continuity Check Passed" : "⚠️ Continuity Issues Detected"}
                  {lastResult.continuity_confidence !== undefined && (
                    <span className="text-gray-400 text-xs ml-2">
                      ({Math.round(lastResult.continuity_confidence * 100)}% Confidence)
                    </span>
                  )}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                  {Object.entries(lastResult.continuity_score).map(([key, val]) => (
                    <div key={key} className="text-center">
                      <p className="text-lg font-bold text-white">{val}</p>
                      <p className="text-[10px] text-gray-500 uppercase">{key.replace("_", " ")}</p>
                    </div>
                  ))}
                </div>
                {lastResult.validated_sources && (
                  <div className="mt-3 pt-3 border-t border-gray-700/50 flex flex-wrap gap-4 text-[10px] text-gray-400">
                    <span>📚 Bible: {lastResult.validated_sources.story_bible_entries || 0}</span>
                    <span>👤 Chars: {lastResult.validated_sources.characters || 0}</span>
                    <span>⏳ Timeline: {lastResult.validated_sources.timeline_events || 0}</span>
                    <span>📖 Total Chapters: {lastResult.validated_sources.total_chapters || 0}</span>
                    <span>🔍 Context Chapters: {lastResult.validated_sources.retrieved_chapters || 0}</span>
                  </div>
                )}
              </div>
              {lastResult.issues.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-xs text-red-400 font-semibold uppercase tracking-wider mb-2">Detected Issues</p>
                  {lastResult.issues.map((issue, i) => (
                    <div key={i} className="flex items-start gap-3 bg-gray-800/50 p-3 rounded-lg border border-gray-700/50">
                      <span className={`mt-0.5 flex-shrink-0 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                        issue.severity === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        issue.severity === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                        issue.severity === 'medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}>
                        {issue.severity}
                      </span>
                      <div>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">{issue.type.replace(/_/g, ' ')}</span>
                        <p className="text-xs text-gray-300">{issue.message}</p>
                      </div>
                    </div>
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
            </motion.div>
          )}
        </div>

        {/* Right Column — AI Co-Writer */}
        <div className="space-y-6 flex flex-col h-[calc(100vh-140px)]">
          {/* Characters sidebar */}
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-card p-0 hidden xl:block overflow-hidden">
            <details className="group">
              <summary className="p-4 cursor-pointer flex items-center justify-between hover:bg-white/5 transition-colors list-none [&::-webkit-details-marker]:hidden">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4 text-violet-400" /> Characters ({characters.length})
                </h3>
                <ChevronDown className="w-4 h-4 text-gray-500 group-open:rotate-180 transition-transform" />
              </summary>
              <div className="px-4 pb-4 border-t border-gray-800/50 pt-3 max-h-48 overflow-y-auto">
                {characters.map((c) => (
                  <div key={c.id} className="flex items-center gap-2 py-1.5">
                    <span className="h-6 w-6 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                      {c.name[0]}
                    </span>
                    <span className="text-xs text-gray-300 truncate">{c.name}</span>
                    <span className="text-[10px] text-gray-600 shrink-0">({c.role})</span>
                  </div>
                ))}
              </div>
            </details>
          </motion.div>

          {/* Timeline sidebar */}
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass-card p-0 hidden xl:block overflow-hidden">
            <details className="group">
              <summary className="p-4 cursor-pointer flex items-center justify-between hover:bg-white/5 transition-colors list-none [&::-webkit-details-marker]:hidden">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400" /> Timeline ({timeline.length})
                </h3>
                <ChevronDown className="w-4 h-4 text-gray-500 group-open:rotate-180 transition-transform" />
              </summary>
              <div className="px-4 pb-4 border-t border-gray-800/50 pt-3 max-h-48 overflow-y-auto">
                {timeline.map((e) => (
                  <div key={e.id} className="flex items-start gap-2 py-1.5 border-l-2 border-gray-700 pl-3 ml-1">
                    <span className="text-[10px] text-violet-400 font-medium whitespace-nowrap">{e.event_order}.</span>
                    <span className="text-xs text-gray-300">{e.event_title}</span>
                  </div>
                ))}
              </div>
            </details>
          </motion.div>

          {/* AI Chat */}
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass-card p-0 flex flex-col flex-1 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-800 bg-gray-900/50 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <h3 className="text-sm font-semibold text-gray-200">
                AI Co-Writer
              </h3>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {chatMessages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                  <MessageSquare className="w-8 h-8 text-gray-500 mb-2" />
                  <p className="text-sm text-gray-400">Ask a question or generate a scene.</p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-violet-600 text-white rounded-br-sm"
                      : "bg-gray-800 border border-gray-700 text-gray-200 rounded-bl-sm"
                  }`}>
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  </div>
                </div>
              ))}
              {generating && (
                <div className="flex justify-start">
                  <div className="bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-sm px-4 py-3">
                    <div className="flex gap-1.5 items-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-4 bg-gray-900/50 border-t border-gray-800">
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={2}
                  className="w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 pr-12 text-sm text-zinc-100 placeholder:text-gray-500 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 focus:outline-none resize-none transition-all"
                  placeholder="Describe the scene you want to generate..."
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
                />
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={handleGenerate}
                  disabled={generating || !prompt.trim()}
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-white text-black px-4 py-2.5 text-sm font-semibold hover:bg-gray-100 disabled:opacity-50 transition-all shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate Story
                </button>
                <button
                  onClick={handleChat}
                  disabled={generating || !prompt.trim()}
                  className="flex items-center justify-center gap-2 rounded-lg border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm font-medium text-gray-200 hover:bg-gray-800 disabled:opacity-50 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  Chat
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
