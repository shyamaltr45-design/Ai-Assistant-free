import { useState } from "react";
import { ExternalLink, Globe, Search, Volume2 } from "lucide-react";
import { SearchSource, SupportedLanguage } from "../../types/jarvis";
import { MarkdownRenderer } from "../MarkdownRenderer";

interface WebSearchModuleProps {
  language: SupportedLanguage;
  onSpeakText: (text: string, lang?: SupportedLanguage) => void;
}

export function WebSearchModule({ language, onSpeakText }: WebSearchModuleProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<SearchSource[]>([]);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (searchText: string) => {
    const trimmed = searchText.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, language }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Web search failed.");
      }
      setAnswer(data.answer);
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to search web.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/15 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <Globe className="w-5 h-5 text-cyan-400" />
            <span>Grounded Web Intelligence</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Live Google Search retrieval with verified citations
          </p>
        </div>
        {answer && (
          <button
            type="button"
            onClick={() => onSpeakText(answer, language)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-xs text-cyan-200 hover:bg-cyan-500/20 transition-colors cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Read Summary</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search live web information, recent breakthroughs, or news..."
            className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70"
          />
        </div>
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="px-5 py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium hover:bg-cyan-500/30 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading ? "Searching..." : "Search Web"}
        </button>
      </form>

      {error && (
        <div className="p-3.5 rounded-lg border border-rose-500/35 bg-rose-500/10 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-3 py-4">
          <div className="h-4 w-3/4 rounded bg-slate-800 animate-pulse" />
          <div className="h-4 w-full rounded bg-slate-800 animate-pulse" />
          <div className="h-4 w-5/6 rounded bg-slate-800 animate-pulse" />
        </div>
      )}

      {!loading && answer && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl border border-slate-700/70 bg-[#0B1528]/80">
            <MarkdownRenderer content={answer} />
          </div>

          {sources.length > 0 && (
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                Verified Sources ({sources.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {sources.map((src) => (
                  <a
                    key={src.uri}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 p-3 rounded-lg border border-cyan-500/20 bg-[#091325] hover:border-cyan-400/50 transition-colors group"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-cyan-200 truncate group-hover:text-cyan-100">
                        {src.title}
                      </p>
                      <p className="text-[11px] font-mono text-slate-400 truncate mt-0.5">
                        {src.uri}
                      </p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!loading && !answer && !error && (
        <div className="py-10 text-center space-y-3">
          <p className="text-sm text-slate-400">
            Enter a query above to retrieve real-time web intelligence grounded via Google Search.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              "Latest SpaceX Starship mission updates",
              "Current gold price per 10 grams in India",
              "ISRO upcoming missions",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  runSearch(sample);
                }}
                className="text-xs px-3 py-1.5 rounded-lg border border-cyan-500/20 bg-[#0B1528] text-slate-300 hover:text-cyan-200 hover:border-cyan-400/40 cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
