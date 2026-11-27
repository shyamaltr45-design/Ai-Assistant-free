import { useState } from "react";
import { BookOpen, BrainCircuit, Volume2 } from "lucide-react";
import { SupportedLanguage } from "../../types/jarvis";
import { MarkdownRenderer } from "../MarkdownRenderer";

interface KnowledgeModuleProps {
  language: SupportedLanguage;
  onSpeakText: (text: string, lang?: SupportedLanguage) => void;
}

type DepthMode = "simple" | "technical" | "analogy" | "quiz";

export function KnowledgeModule({ language, onSpeakText }: KnowledgeModuleProps) {
  const [topic, setTopic] = useState("");
  const [depth, setDepth] = useState<DepthMode>("technical");
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recentTopics, setRecentTopics] = useState<string[]>([]);

  const exploreTopic = async (targetTopic: string, targetDepth = depth) => {
    const trimmed = targetTopic.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: trimmed,
          depth: targetDepth,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Knowledge retrieval failed.");
      }
      setContent(data.content);
      setRecentTopics((prev) => [trimmed, ...prev.filter((t) => t !== trimmed)].slice(0, 6));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load topic.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    exploreTopic(topic);
  };

  return (
    <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/15 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-cyan-400" />
            <span>Knowledge & Synthesis Core</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Structured conceptual briefings across science, engineering, and humanities
          </p>
        </div>

        {content && (
          <button
            type="button"
            onClick={() => onSpeakText(content, language)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-xs text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Audio Briefing</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "simple", label: "Explain Simply" },
              { id: "technical", label: "Technical Deep Dive" },
              { id: "analogy", label: "Mental Analogy" },
              { id: "quiz", label: "Diagnostic Quiz" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => {
                setDepth(mode.id);
                if (topic.trim()) exploreTopic(topic, mode.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                depth === mode.id
                  ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-700 bg-[#0B1528] text-slate-300 hover:border-cyan-500/40"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter any complex topic (e.g., Tokamak nuclear fusion, Transformer attention, CRISPR)..."
              className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="px-5 py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium hover:bg-cyan-500/30 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? "Synthesizing..." : "Analyze Topic"}
          </button>
        </div>
      </form>

      {recentTopics.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span>Recent:</span>
          {recentTopics.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setTopic(item);
                exploreTopic(item);
              }}
              className="px-2.5 py-1 rounded border border-slate-700 bg-[#0B1528] text-slate-300 hover:text-cyan-200 hover:border-cyan-500/40 cursor-pointer"
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg border border-rose-500/35 bg-rose-500/10 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-3 py-4">
          <div className="h-4 w-2/3 rounded bg-slate-800 animate-pulse" />
          <div className="h-4 w-full rounded bg-slate-800 animate-pulse" />
          <div className="h-4 w-5/6 rounded bg-slate-800 animate-pulse" />
        </div>
      )}

      {!loading && content && (
        <div className="p-5 rounded-xl border border-slate-700/70 bg-[#0B1528]/80">
          <MarkdownRenderer content={content} />
        </div>
      )}
    </div>
  );
}
