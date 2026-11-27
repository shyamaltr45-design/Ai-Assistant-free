import { useMemo, useState } from "react";
import { Download, FileText, Pin, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { NoteItem } from "../../types/jarvis";

interface NotesModuleProps {
  notes: NoteItem[];
  onAddNote: (title: string, content: string) => NoteItem;
  onUpdateNote: (id: string, patch: Partial<NoteItem>) => void;
  onDeleteNote: (id: string) => void;
  onAskJarvisSummarize: (note: NoteItem) => void;
}

export function NotesModule({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAskJarvisSummarize,
}: NotesModuleProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));
    if (!q) return sorted;
    return sorted.filter(
      (n) =>
        n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, search]);

  const activeNote = notes.find((n) => n.id === selectedId) ?? filteredNotes[0] ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() && !newContent.trim()) return;
    const created = onAddNote(
      newTitle.trim() || "Untitled Briefing",
      newContent.trim()
    );
    setSelectedId(created.id);
    setNewTitle("");
    setNewContent("");
  };

  const handleExport = (note: NoteItem) => {
    const blob = new Blob([`${note.title}\n\n${note.content}`], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "note"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Left List & Quick Create */}
      <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-cyan-200 flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Notes Archive ({notes.length})</span>
          </h2>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter notes..."
            className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70"
          />
        </div>

        <form onSubmit={handleCreate} className="space-y-2 pt-1 border-t border-slate-800">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New note title..."
            className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70"
          />
          <textarea
            rows={2}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Note details..."
            className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 resize-none"
          />
          <button
            type="submit"
            disabled={!newTitle.trim() && !newContent.trim()}
            className="w-full py-2 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:bg-cyan-500/30 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save Note</span>
          </button>
        </form>

        <div className="space-y-2 max-h-72 overflow-y-auto">
          {filteredNotes.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-6">
              No notes match your search.
            </p>
          ) : (
            filteredNotes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => setSelectedId(note.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  activeNote?.id === note.id
                    ? "border-cyan-400/60 bg-cyan-500/12"
                    : "border-slate-800 bg-[#0B1528]/70 hover:border-slate-600"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-100 truncate">
                    {note.title}
                  </span>
                  {note.pinned && <Pin className="w-3 h-3 text-cyan-300 shrink-0" />}
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-1">
                  {note.content || "Empty note"}
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="lg:col-span-2 rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 flex flex-col min-h-[420px]">
        {activeNote ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cyan-500/15">
              <span className="text-xs font-mono-tabular text-slate-400">
                Updated {new Date(activeNote.updatedAt).toLocaleString()}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAskJarvisSummarize(activeNote)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-xs text-cyan-200 hover:bg-cyan-500/20 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Analyze with JARVIS</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateNote(activeNote.id, { pinned: !activeNote.pinned })
                  }
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                    activeNote.pinned
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-100"
                      : "border-slate-700 bg-[#0B1528] text-slate-300"
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>{activeNote.pinned ? "Pinned" : "Pin"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport(activeNote)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-[#0B1528] text-xs text-slate-300 hover:border-cyan-400/50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteNote(activeNote.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-xs text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>

            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
              className="mt-4 bg-transparent font-display text-xl font-semibold text-cyan-100 focus:outline-none"
            />
            <textarea
              value={activeNote.content}
              onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
              placeholder="Write your technical notes, ideas, or research logs..."
              className="mt-3 flex-1 w-full bg-[#040913]/60 border border-slate-800 rounded-lg p-4 text-sm text-slate-200 leading-relaxed focus:outline-none focus:border-cyan-500/50 resize-none"
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
            <p className="text-sm text-slate-400">
              Select a note from the archive or create a new briefing on the left.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
