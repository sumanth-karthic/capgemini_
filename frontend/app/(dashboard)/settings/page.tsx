"use client";

import { useState } from "react";
import Header from "@/components/shared/Header";

export default function SettingsPage() {
  const [apiUrl, setApiUrl] = useState(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // In a real app, this would persist to localStorage or env
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="animate-fade-in">
      <Header title="Settings" subtitle="Configure your Story Co-Writer Agent" />

      <div className="max-w-2xl space-y-6">
        {/* API Configuration */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">API Configuration</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-wider mb-1">Backend API URL</label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <button
              onClick={handleSave}
              className="rounded-lg bg-violet-600 px-6 py-2 text-sm font-medium text-white hover:bg-violet-700 transition-colors"
            >
              {saved ? "✓ Saved" : "Save Settings"}
            </button>
          </div>
        </div>

        {/* Tech Stack Info */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Tech Stack</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Frontend", value: "Next.js 15 + React + TailwindCSS" },
              { label: "Backend", value: "FastAPI + Python" },
              { label: "AI Model", value: "Llama 3.3 70B (Groq)" },
              { label: "Embeddings", value: "all-MiniLM-L6-v2 (384d)" },
              { label: "Agent", value: "LangChain (3 tools)" },
              { label: "Database", value: "PostgreSQL + pgvector" },
              { label: "RAG Strategy", value: "Summary-first retrieval" },
              { label: "Deployment", value: "Docker Compose" },
            ].map((item) => (
              <div key={item.label} className="rounded-lg bg-gray-800/50 px-3 py-2">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">{item.label}</p>
                <p className="text-xs text-gray-300 mt-0.5">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* About */}
        <div className="glass-card p-6">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">About</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Story Co-Writer Agent is an AI-powered writing assistant that helps writers maintain story consistency,
            manage character arcs, preserve world rules, generate scenes and dialogues, and perform continuity
            checking using Retrieval-Augmented Generation (RAG) with Llama 3.3 70B via Groq and pgvector.
          </p>
        </div>
      </div>
    </div>
  );
}
