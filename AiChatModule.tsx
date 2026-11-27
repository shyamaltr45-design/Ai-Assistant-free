import { useEffect, useRef, useState } from "react";
import { Send, Trash2, Volume2, Mic, Square } from "lucide-react";
import { AiStatus, ChatMessage, SupportedLanguage } from "../../types/jarvis";
import { MarkdownRenderer } from "../MarkdownRenderer";

interface AiChatModuleProps {
  messages: ChatMessage[];
  aiStatus: AiStatus;
  language: SupportedLanguage;
  onSendMessage: (text: string) => void;
  onSpeakText: (text: string, lang?: SupportedLanguage) => void;
  onStopSpeaking: () => void;
  onClearChat: () => void;
  onToggleListening: () => void;
  isListening: boolean;
}

const SUGGESTIONS: Record<SupportedLanguage, string[]> = {
  en: [
    "Explain quantum entanglement simply, Jarvis",
    "Write a responsive HTML & CSS card grid",
    "Solve: 3x + 14 = 59 step by step",
    "Add a high-priority task to review system logs",
  ],
  hi: [
    "क्वांटम कंप्यूटिंग को सरल भाषा में समझाएं",
    "पायथन में फिबोनाची सीरीज का कोड लिखें",
    "मुझे 10 मिनट बाद पानी पीने की याद दिलाएं",
    "एक सुंदर वेब पेज का HTML कोड बनाएं",
  ],
  bn: [
    "কোয়ান্টাম কম্পিউটিং সহজভাবে বুঝিয়ে বলো",
    "পাইথনে একটি প্রাইম নম্বর চেকার কোড লেখো",
    "১০ মিনিট পর মিটিংয়ের রিমাইন্ডার সেট করো",
    "একটি সুন্দর ওয়েব কার্ডের HTML এবং CSS লেখো",
  ],
};

export function AiChatModule({
  messages,
  aiStatus,
  language,
  onSendMessage,
  onSpeakText,
  onStopSpeaking,
  onClearChat,
  onToggleListening,
  isListening,
}: AiChatModuleProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, aiStatus]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || aiStatus === "Thinking") return;
    onSendMessage(trimmed);
    setInput("");
  };

  return (
    <div className="flex flex-col h-full min-h-[540px] max-h-[72vh] rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-cyan-500/15 bg-[#0A1324]/70">
        <div>
          <h2 className="font-display text-base font-semibold tracking-wide text-cyan-200">
            Neural Command Console
          </h2>
          <p className="text-xs text-slate-400">
            Contextual session memory · Multilingual reasoning · HUD action tools
          </p>
        </div>
        <button
          type="button"
          onClick={onClearChat}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-300 border border-slate-700/80 hover:border-cyan-500/40 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>New Session</span>
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div className="flex items-center gap-2 mb-1 text-[11px] font-mono-tabular text-slate-400">
              <span>{msg.role === "user" ? "Sir" : "JARVIS"}</span>
              <span aria-hidden="true">·</span>
              <span>{msg.timestamp}</span>
              {msg.role === "assistant" && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() =>
                      aiStatus === "Speaking"
                        ? onStopSpeaking()
                        : onSpeakText(msg.content, msg.language)
                    }
                    className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 cursor-pointer"
                    title="Read response aloud"
                  >
                    {aiStatus === "Speaking" ? (
                      <Square className="w-3 h-3 fill-current" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>{aiStatus === "Speaking" ? "Stop" : "Speak"}</span>
                  </button>
                </>
              )}
            </div>

            <div
              className={`max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3 border ${
                msg.role === "user"
                  ? "bg-cyan-500/12 border-cyan-500/30 text-slate-100"
                  : "bg-[#0B1528]/90 border-slate-700/70 text-slate-200"
              }`}
            >
              {msg.role === "user" ? (
                <p className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>
              ) : (
                <MarkdownRenderer content={msg.content} />
              )}

              {msg.actionsApplied && msg.actionsApplied.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-cyan-500/15 text-xs text-cyan-300/90 font-mono-tabular">
                  Executed: {msg.actionsApplied.join(" · ")}
                </div>
              )}
            </div>
          </div>
        ))}

        {aiStatus === "Thinking" && (
          <div className="flex flex-col items-start">
            <span className="text-[11px] font-mono-tabular text-amber-300/90 mb-1">
              JARVIS · Processing
            </span>
            <div className="rounded-xl px-4 py-3 bg-[#0B1528]/90 border border-amber-500/30 text-sm text-amber-200/90 flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span>Analyzing request, Sir...</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Suggestions */}
      {messages.length <= 2 && (
        <div className="px-5 py-2.5 border-t border-cyan-500/10 bg-[#050A14]/70 flex flex-wrap gap-2">
          {SUGGESTIONS[language].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onSendMessage(suggestion)}
              className="text-xs px-3 py-1.5 rounded-lg border border-cyan-500/20 bg-[#091326] text-slate-300 hover:text-cyan-200 hover:border-cyan-400/50 transition-colors cursor-pointer text-left"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3.5 border-t border-cyan-500/20 bg-[#060C18] flex items-center gap-2.5"
      >
        <button
          type="button"
          onClick={onToggleListening}
          aria-label={isListening ? "Stop microphone" : "Start voice input"}
          className={`p-2.5 rounded-lg border transition-colors shrink-0 cursor-pointer ${
            isListening
              ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
              : "bg-[#0B1528] border-slate-700 text-slate-300 hover:border-cyan-500/40 hover:text-cyan-200"
          }`}
        >
          <Mic className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            language === "hi"
              ? "JARVIS को निर्देश दें (हिन्दी, বাংলা या English)..."
              : language === "bn"
              ? "JARVIS-কে নির্দেশ দিন (বাংলা, हिन्दी বা English)..."
              : "Direct JARVIS (Ask questions, write code, manage tasks, or translate)..."
          }
          className="flex-1 bg-[#0B1528] border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70"
        />

        <button
          type="submit"
          disabled={!input.trim() || aiStatus === "Thinking"}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium hover:bg-cyan-500/30 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
