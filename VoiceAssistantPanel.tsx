import { Mic, MicOff, Radio, RefreshCw, Square, Volume2 } from "lucide-react";
import {
  AiStatus,
  ChatMessage,
  LANGUAGE_LABELS,
  SupportedLanguage,
} from "../../types/jarvis";
import { HolographicCore } from "../HolographicCore";

interface VoiceAssistantPanelProps {
  aiStatus: AiStatus;
  audioLevel: number;
  isListening: boolean;
  wakeWordEnabled: boolean;
  wakeWordArmed: boolean;
  continuousConversation: boolean;
  language: SupportedLanguage;
  autoDetectLanguage: boolean;
  interimTranscript: string;
  lastAssistantMessage?: ChatMessage;
  speechSupported: boolean;
  voiceError: string | null;
  onToggleListening: () => void;
  onStopSpeaking: () => void;
  onToggleWakeWord: () => void;
  onToggleContinuous: () => void;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  onSendQuickCommand: (text: string) => void;
  onReplayLast: () => void;
}

const VOICE_PROMPTS: Record<SupportedLanguage, string[]> = {
  en: [
    "Good evening Jarvis, what can you do?",
    "Check the weather in Kolkata",
    "Explain black holes in 3 sentences",
  ],
  hi: [
    "नमस्ते जार्विस, आप कैसे हैं?",
    "आज का मौसम कैसा है?",
    "कृत्रिम बुद्धिमत्ता के बारे में बताएं",
  ],
  bn: [
    "হ্যালো জার্ভিস, তুমি কেমন আছো?",
    "কলকাতার আবহাওয়া কেমন?",
    "মহাকাশ বিজ্ঞান সম্পর্কে সংক্ষেপে বলো",
  ],
};

export function VoiceAssistantPanel({
  aiStatus,
  audioLevel,
  isListening,
  wakeWordEnabled,
  wakeWordArmed,
  continuousConversation,
  language,
  autoDetectLanguage,
  interimTranscript,
  lastAssistantMessage,
  speechSupported,
  voiceError,
  onToggleListening,
  onStopSpeaking,
  onToggleWakeWord,
  onToggleContinuous,
  onChangeLanguage,
  onSendQuickCommand,
  onReplayLast,
}: VoiceAssistantPanelProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Centerpiece Holographic Core Stage */}
      <div className="lg:col-span-7 rounded-xl border border-cyan-500/25 bg-[#060D1A]/90 p-6 flex flex-col items-center justify-between min-h-[480px] relative overflow-hidden">
        <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular text-slate-400">
          <span>
            Active Locale: {LANGUAGE_LABELS[language].name} ({LANGUAGE_LABELS[language].speechLocale})
          </span>
          <span>
            {autoDetectLanguage ? "Auto-Detect Active" : "Manual Language Lock"}
          </span>
        </div>

        <div className="my-4">
          <HolographicCore
            status={aiStatus}
            audioLevel={audioLevel}
            onCoreClick={
              aiStatus === "Speaking" ? onStopSpeaking : onToggleListening
            }
          />
        </div>

        {/* Live Transcript / Response Subtitle */}
        <div className="w-full max-w-xl text-center space-y-3">
          {interimTranscript ? (
            <div className="px-4 py-2.5 rounded-lg border border-cyan-400/35 bg-cyan-500/10 text-sm text-cyan-100">
              “{interimTranscript}”
            </div>
          ) : lastAssistantMessage ? (
            <div className="px-4 py-3 rounded-lg border border-slate-700/70 bg-[#0B1528]/80 text-sm text-slate-200 line-clamp-3">
              {lastAssistantMessage.content}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Click the core or microphone to speak with JARVIS, Sir.
            </p>
          )}

          {voiceError && (
            <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
              {voiceError}
            </p>
          )}

          {/* Primary Voice Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onToggleListening}
              disabled={!speechSupported}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-40 ${
                isListening
                  ? "bg-cyan-500/25 border-cyan-400 text-cyan-100"
                  : "bg-cyan-500/15 border-cyan-500/40 text-cyan-200 hover:bg-cyan-500/25"
              }`}
            >
              {isListening ? (
                <Mic className="w-4 h-4 text-cyan-300" />
              ) : (
                <MicOff className="w-4 h-4 text-cyan-300" />
              )}
              <span>{isListening ? "Stop Listening" : "Start Listening"}</span>
            </button>

            {aiStatus === "Speaking" && (
              <button
                type="button"
                onClick={onStopSpeaking}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium border border-amber-400/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Interrupt / Stop Speaking</span>
              </button>
            )}

            {lastAssistantMessage && aiStatus !== "Speaking" && (
              <button
                type="button"
                onClick={onReplayLast}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-medium border border-slate-700 bg-[#0B1528] text-slate-200 hover:border-cyan-400/50 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
                <span>Replay Response</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right Control Column: Language, Modes & Quick Voice Commands */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-4">
          <h3 className="font-display text-sm font-semibold text-cyan-200">
            Voice & Multilingual Protocol
          </h3>

          {/* Language Selector */}
          <div className="space-y-2">
            <label className="text-xs text-slate-400 block">
              Active Speech & AI Language
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["en", "hi", "bn"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLanguage(code)}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    language === code
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                      : "border-slate-700 bg-[#0B1528] text-slate-300 hover:border-cyan-500/40"
                  }`}
                >
                  {LANGUAGE_LABELS[code].native}
                </button>
              ))}
            </div>
          </div>

          {/* Continuous & Wake Word Toggles */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onToggleContinuous}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-[#0B1528]/80 hover:border-cyan-500/35 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 text-cyan-400" />
                <div>
                  <p className="text-xs font-medium text-slate-100">
                    Continuous Conversation
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Auto-listen after JARVIS finishes speaking
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-mono ${
                  continuousConversation ? "text-cyan-300" : "text-slate-500"
                }`}
              >
                {continuousConversation ? "ON" : "OFF"}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleWakeWord}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-[#0B1528]/80 hover:border-cyan-500/35 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Radio className="w-4 h-4 text-cyan-400" />
                <div>
                  <p className="text-xs font-medium text-slate-100">
                    Wake Word: “Hey Jarvis”
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {wakeWordEnabled
                      ? wakeWordArmed
                        ? "Armed — say 'Hey Jarvis' followed by command"
                        : "Enabled — click Start Listening to arm"
                      : "Hands-free phrase trigger"}
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-mono ${
                  wakeWordEnabled ? "text-cyan-300" : "text-slate-500"
                }`}
              >
                {wakeWordEnabled ? "ON" : "OFF"}
              </span>
            </button>
          </div>
        </div>

        {/* Instant Spoken Prompts */}
        <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-3 flex-1">
          <h3 className="font-display text-sm font-semibold text-cyan-200">
            Quick Voice Commands
          </h3>
          <p className="text-xs text-slate-400">
            Test JARVIS natural response and voice synthesis in the active language:
          </p>
          <div className="space-y-2">
            {VOICE_PROMPTS[language].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onSendQuickCommand(prompt)}
                className="w-full text-left p-3 rounded-lg border border-slate-800 bg-[#0B1528]/80 text-xs text-slate-200 hover:border-cyan-400/50 hover:text-cyan-100 transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
