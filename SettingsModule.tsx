import { useEffect, useState } from "react";
import { CheckCircle2, Mic, Settings, ShieldCheck, Volume2 } from "lucide-react";
import {
  GeminiVoiceName,
  HudTheme,
  JarvisSettings,
  LANGUAGE_LABELS,
  ReasoningLevel,
  SupportedLanguage,
} from "../../types/jarvis";

interface SettingsModuleProps {
  settings: JarvisSettings;
  onUpdateSettings: (patch: Partial<JarvisSettings>) => void;
  availableBrowserVoices: SpeechSynthesisVoice[];
  onTestVoice: () => void;
}

export function SettingsModule({
  settings,
  onUpdateSettings,
  availableBrowserVoices,
  onTestVoice,
}: SettingsModuleProps) {
  const [micState, setMicState] = useState<string>("unknown");
  const [serverStatus, setServerStatus] = useState<{
    aiConfigured: boolean;
    model: string;
    ttsModel: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setServerStatus(d))
      .catch(() => setServerStatus(null));

    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "microphone" as PermissionName })
        .then((res) => {
          setMicState(res.state);
          res.onchange = () => setMicState(res.state);
        })
        .catch(() => setMicState("prompt"));
    }
  }, []);

  const requestMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicState("granted");
    } catch {
      setMicState("denied");
    }
  };

  const geminiVoices: Array<{ id: GeminiVoiceName; desc: string }> = [
    { id: "Charon", desc: "Deep, calm analytical male assistant" },
    { id: "Fenrir", desc: "Authoritative, resonant voice" },
    { id: "Kore", desc: "Clear, crisp neutral voice" },
    { id: "Zephyr", desc: "Warm, poised conversational voice" },
    { id: "Puck", desc: "Bright, agile assistant voice" },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Language & Voice Synthesis */}
      <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-5">
        <div className="border-b border-cyan-500/15 pb-3">
          <h2 className="font-display text-base font-semibold text-cyan-200 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-cyan-400" />
            <span>Language & Voice Synthesis</span>
          </h2>
        </div>

        {/* Language */}
        <div className="space-y-2">
          <label className="text-xs text-slate-300 font-medium block">
            Primary Language
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["en", "hi", "bn"] as SupportedLanguage[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onUpdateSettings({ language: code })}
                className={`py-2.5 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                  settings.language === code
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                    : "border-slate-700 bg-[#0B1528] text-slate-300"
                }`}
              >
                {LANGUAGE_LABELS[code].name} · {LANGUAGE_LABELS[code].native}
              </button>
            ))}
          </div>
        </div>

        {/* Auto-Detect Toggle */}
        <label className="flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-[#0B1528]/80 cursor-pointer">
          <div>
            <p className="text-xs font-medium text-slate-100">
              Auto-Detect Language
            </p>
            <p className="text-[11px] text-slate-400">
              Automatically match English, Hindi, or Bengali from user input
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.autoDetectLanguage}
            onChange={(e) =>
              onUpdateSettings({ autoDetectLanguage: e.target.checked })
            }
            className="w-4 h-4 accent-cyan-400"
          />
        </label>

        {/* Voice Engine */}
        <div className="space-y-2">
          <label className="text-xs text-slate-300 font-medium block">
            Speech Synthesis Engine
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onUpdateSettings({ voiceEngine: "gemini" })}
              className={`p-3 rounded-lg border text-left cursor-pointer ${
                settings.voiceEngine === "gemini"
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-700 bg-[#0B1528] text-slate-300"
              }`}
            >
              <p className="text-xs font-semibold">Neural AI Voice</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Native English, Hindi & Bengali audio
              </p>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ voiceEngine: "browser" })}
              className={`p-3 rounded-lg border text-left cursor-pointer ${
                settings.voiceEngine === "browser"
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                  : "border-slate-700 bg-[#0B1528] text-slate-300"
              }`}
            >
              <p className="text-xs font-semibold">Browser Web Speech</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Instant local OS synthesis
              </p>
            </button>
          </div>
        </div>

        {/* Voice Persona Selector */}
        {settings.voiceEngine === "gemini" ? (
          <div className="space-y-2">
            <label className="text-xs text-slate-300 font-medium block">
              JARVIS Voice Persona
            </label>
            <select
              value={settings.geminiVoice}
              onChange={(e) =>
                onUpdateSettings({
                  geminiVoice: e.target.value as GeminiVoiceName,
                })
              }
              className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              {geminiVoices.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.id} — {v.desc}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="text-xs text-slate-300 font-medium block">
              Browser Voice
            </label>
            <select
              value={settings.browserVoiceURI}
              onChange={(e) =>
                onUpdateSettings({ browserVoiceURI: e.target.value })
              }
              className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="">System Default for Active Language</option>
              {availableBrowserVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Speed & Volume */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Speech Speed</span>
              <span className="font-mono-tabular text-cyan-300">
                {settings.speechRate.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.5}
              step={0.05}
              value={settings.speechRate}
              onChange={(e) =>
                onUpdateSettings({ speechRate: Number(e.target.value) })
              }
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Master Volume</span>
              <span className="font-mono-tabular text-cyan-300">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) =>
                onUpdateSettings({ volume: Number(e.target.value) })
              }
              className="w-full accent-cyan-400"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onTestVoice}
          className="px-4 py-2 rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
        >
          Test JARVIS Voice
        </button>
      </div>

      {/* System, Theme, Mic & AI Brain Configuration */}
      <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-5">
        <div className="border-b border-cyan-500/15 pb-3">
          <h2 className="font-display text-base font-semibold text-cyan-200 flex items-center gap-2">
            <Settings className="w-4 h-4 text-cyan-400" />
            <span>HUD Theme, Permissions & AI Brain</span>
          </h2>
        </div>

        {/* Dark Futuristic Theme */}
        <div className="space-y-2">
          <label className="text-xs text-slate-300 font-medium block">
            Dark Futuristic Interface Theme
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "stark-navy", label: "Stark Lab Navy" },
                { id: "obsidian", label: "Deep Obsidian Black" },
              ] as Array<{ id: HudTheme; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({ hudTheme: t.id })}
                className={`py-2.5 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                  settings.hudTheme === t.id
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                    : "border-slate-700 bg-[#0B1528] text-slate-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Reasoning Level */}
        <div className="space-y-2">
          <label className="text-xs text-slate-300 font-medium block">
            AI Reasoning Depth
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["LOW", "MEDIUM", "HIGH"] as ReasoningLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => onUpdateSettings({ reasoningLevel: lvl })}
                className={`py-2 px-3 rounded-lg border text-xs font-mono cursor-pointer ${
                  settings.reasoningLevel === lvl
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                    : "border-slate-700 bg-[#0B1528] text-slate-300"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-[#0B1528]/80 cursor-pointer">
          <div>
            <p className="text-xs font-medium text-slate-100">
              Concise Spoken Replies
            </p>
            <p className="text-[11px] text-slate-400">
              Optimize conversational replies for brisk voice interaction
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.conciseResponses}
            onChange={(e) =>
              onUpdateSettings({ conciseResponses: e.target.checked })
            }
            className="w-4 h-4 accent-cyan-400"
          />
        </label>

        {/* Microphone Permission */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1528]/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Mic className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <p className="text-xs font-medium text-slate-100">
                Microphone Access
              </p>
              <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                Permission state: {micState}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestMicrophone}
            className="px-3 py-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-xs text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
          >
            {micState === "granted" ? "Verified" : "Grant Access"}
          </button>
        </div>

        {/* Server-Side AI Brain Status */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#0B1528]/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>AI API Server Integration</span>
            </span>
            <span className="text-xs font-mono text-emerald-300 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {serverStatus?.aiConfigured ? "Connected" : "Checking"}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Gemini model calls are secured on the backend server ({serverStatus?.model || "gemini-4-hydrogen"} · TTS {serverStatus?.ttsModel || "gemini-3.8-flash-lite-tts"}). API credentials are managed via environment secrets without browser exposure.
          </p>
        </div>
      </div>
    </div>
  );
}
