import { useMemo, useState } from "react";
import { Code2, Eye, Play } from "lucide-react";
import { SupportedLanguage } from "../../types/jarvis";
import { MarkdownRenderer } from "../MarkdownRenderer";

interface CodeModuleProps {
  language: SupportedLanguage;
}

type CodeLang = "HTML" | "CSS" | "JavaScript" | "TypeScript" | "Python";
type CodeMode = "generate" | "debug" | "refactor" | "explain";

function extractHtmlBlock(markdown: string): string | null {
  const htmlMatch = markdown.match(/```html\s*\n([\s\S]*?)```/i);
  if (htmlMatch?.[1]) return htmlMatch[1];
  return null;
}

export function CodeModule({ language }: CodeModuleProps) {
  const [codeLang, setCodeLang] = useState<CodeLang>("HTML");
  const [mode, setMode] = useState<CodeMode>("generate");
  const [prompt, setPrompt] = useState("");
  const [existingCode, setExistingCode] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);

  const htmlPreview = useMemo(
    () => (result ? extractHtmlBlock(result) : null),
    [result]
  );

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          codeLanguage: codeLang,
          mode,
          existingCode,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Code generation failed.");
      }
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to synthesize code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/15 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-cyan-400" />
            <span>Engineering & Code Synthesis</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            HTML, CSS, JavaScript, TypeScript, and Python generation with live HTML sandbox preview
          </p>
        </div>
        {htmlPreview && (
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-xs text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showPreview ? "Hide Live Preview" : "Show Live Preview"}</span>
          </button>
        )}
      </div>

      <form onSubmit={handleRun} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Code Language */}
          <div className="flex flex-wrap gap-1.5">
            {(["HTML", "CSS", "JavaScript", "TypeScript", "Python"] as const).map(
              (lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setCodeLang(lang)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    codeLang === lang
                      ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                      : "border-slate-700 bg-[#0B1528] text-slate-300 hover:border-cyan-500/40"
                  }`}
                >
                  {lang}
                </button>
              )
            )}
          </div>

          {/* Mode */}
          <div className="flex flex-wrap gap-1.5">
            {(["generate", "debug", "refactor", "explain"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded-lg text-xs capitalize border transition-colors cursor-pointer ${
                  mode === m
                    ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                    : "border-slate-700 bg-[#0B1528] text-slate-400 hover:text-slate-200"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            mode === "generate"
              ? `Describe what to build in ${codeLang} (e.g., Interactive glowing solar system orbital card in HTML/CSS/JS)...`
              : `Describe the issue or what you want to ${mode}...`
          }
          className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 resize-none"
        />

        {mode !== "generate" && (
          <textarea
            rows={4}
            value={existingCode}
            onChange={(e) => setExistingCode(e.target.value)}
            placeholder="Paste existing code snippet here..."
            className="w-full bg-[#040913] border border-slate-700/80 rounded-lg p-3.5 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400/70"
          />
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium hover:bg-cyan-500/30 disabled:opacity-40 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{loading ? "Synthesizing..." : "Execute Code Synthesis"}</span>
          </button>
        </div>
      </form>

      {error && (
        <div className="p-3.5 rounded-lg border border-rose-500/35 bg-rose-500/10 text-sm text-rose-200">
          {error}
        </div>
      )}

      {loading && (
        <div className="space-y-3 py-4">
          <div className="h-4 w-1/2 rounded bg-slate-800 animate-pulse" />
          <div className="h-32 w-full rounded bg-slate-800 animate-pulse" />
        </div>
      )}

      {!loading && result && (
        <div className="space-y-4">
          {htmlPreview && showPreview && (
            <div className="rounded-xl border border-cyan-500/30 overflow-hidden bg-white">
              <div className="px-3 py-1.5 bg-[#081224] border-b border-cyan-500/20 text-xs font-mono text-cyan-300">
                Sandboxed Live Preview
              </div>
              <iframe
                title="JARVIS Code Live Preview"
                sandbox="allow-scripts"
                srcDoc={htmlPreview}
                className="w-full h-72 border-0"
              />
            </div>
          )}

          <div className="p-4 rounded-xl border border-slate-700/70 bg-[#0B1528]/80">
            <MarkdownRenderer content={result} />
          </div>
        </div>
      )}
    </div>
  );
}
