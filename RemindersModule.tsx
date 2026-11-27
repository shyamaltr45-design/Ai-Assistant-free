import { useEffect, useState } from "react";
import { AlarmClock, Bell, BellRing, Plus, Trash2 } from "lucide-react";
import { ReminderItem } from "../../types/jarvis";

interface RemindersModuleProps {
  reminders: ReminderItem[];
  onAddReminder: (title: string, triggerAtMs: number) => void;
  onDeleteReminder: (id: string) => void;
}

function formatCountdown(targetMs: number, nowMs: number): string {
  const diff = Math.max(0, targetMs - nowMs);
  if (diff === 0) return "Due Now";
  const totalSec = Math.floor(diff / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

export function RemindersModule({
  reminders,
  onAddReminder,
  onDeleteReminder,
}: RemindersModuleProps) {
  const [title, setTitle] = useState("");
  const [minutes, setMinutes] = useState("10");
  const [customDateTime, setCustomDateTime] = useState("");
  const [mode, setMode] = useState<"timer" | "datetime">("timer");
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const requestNotifications = async () => {
    if (typeof Notification === "undefined") return;
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let triggerAtMs = Date.now() + 10 * 60_000;
    if (mode === "timer") {
      const mins = Math.max(1, Number(minutes) || 10);
      triggerAtMs = Date.now() + mins * 60_000;
    } else if (customDateTime) {
      const parsed = new Date(customDateTime).getTime();
      if (Number.isFinite(parsed) && parsed > Date.now()) {
        triggerAtMs = parsed;
      }
    }

    onAddReminder(title.trim(), triggerAtMs);
    setTitle("");
  };

  return (
    <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/15 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <AlarmClock className="w-5 h-5 text-cyan-400" />
            <span>Chronos Reminder System</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Live countdown timers with audible chime and JARVIS voice alert
          </p>
        </div>

        {notifPerm !== "granted" && notifPerm !== "unsupported" && (
          <button
            type="button"
            onClick={requestNotifications}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-xs text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Enable Desktop Alerts</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("timer")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
              mode === "timer"
                ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                : "border-slate-700 bg-[#0B1528] text-slate-400"
            }`}
          >
            Countdown Timer
          </button>
          <button
            type="button"
            onClick={() => setMode("datetime")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
              mode === "datetime"
                ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-100"
                : "border-slate-700 bg-[#0B1528] text-slate-400"
            }`}
          >
            Specific Date & Time
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Reminder subject (e.g., Review telemetry calibration)..."
            className="sm:col-span-6 bg-[#0B1528] border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70"
          />

          {mode === "timer" ? (
            <div className="sm:col-span-4 flex items-center gap-2">
              <input
                type="number"
                min={1}
                max={1440}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="w-24 bg-[#0B1528] border border-slate-700/80 rounded-lg px-3 py-2.5 text-sm font-mono-tabular text-slate-100 focus:outline-none focus:border-cyan-400/70"
              />
              <span className="text-xs text-slate-400">min</span>
              <div className="flex gap-1">
                {["5", "15", "60"].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMinutes(preset)}
                    className="px-2 py-1.5 rounded border border-slate-700 bg-[#0B1528] text-[11px] font-mono-tabular text-slate-300 hover:border-cyan-400/50 cursor-pointer"
                  >
                    {preset}m
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <input
              type="datetime-local"
              value={customDateTime}
              onChange={(e) => setCustomDateTime(e.target.value)}
              className="sm:col-span-4 bg-[#0B1528] border border-slate-700/80 rounded-lg px-3 py-2.5 text-xs font-mono-tabular text-slate-100 focus:outline-none focus:border-cyan-400/70"
            />
          )}

          <button
            type="submit"
            disabled={!title.trim()}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium hover:bg-cyan-500/30 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule</span>
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {reminders.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            No active reminders. Schedule a timer above or ask JARVIS by voice.
          </div>
        ) : (
          reminders.map((rem) => (
            <div
              key={rem.id}
              className={`flex items-center justify-between gap-4 p-4 rounded-xl border ${
                rem.triggered
                  ? "border-amber-400/45 bg-amber-500/10"
                  : "border-slate-800 bg-[#0B1528]/80"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <BellRing
                  className={`w-5 h-5 shrink-0 ${
                    rem.triggered ? "text-amber-300" : "text-cyan-400"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-100 truncate">
                    {rem.title}
                  </p>
                  <p className="text-xs font-mono-tabular text-slate-400 mt-0.5">
                    Scheduled for {new Date(rem.triggerAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className={`font-mono-tabular text-sm font-semibold ${
                    rem.triggered ? "text-amber-300" : "text-cyan-200"
                  }`}
                >
                  {rem.triggered
                    ? "Alert Triggered"
                    : formatCountdown(rem.triggerAt, nowMs)}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteReminder(rem.id)}
                  aria-label="Delete reminder"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
