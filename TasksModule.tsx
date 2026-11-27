import { useMemo, useState } from "react";
import { CheckCircle2, Circle, ListTodo, Plus, Trash2 } from "lucide-react";
import { TaskItem } from "../../types/jarvis";

interface TasksModuleProps {
  tasks: TaskItem[];
  onAddTask: (
    title: string,
    priority: "low" | "medium" | "high",
    category: string
  ) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onClearCompleted: () => void;
}

export function TasksModule({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onClearCompleted,
}: TasksModuleProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [category, setCategory] = useState("General");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  const filteredTasks = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    return tasks;
  }, [tasks, filter]);

  const activeCount = tasks.filter((t) => !t.completed).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(title.trim(), priority, category.trim() || "General");
    setTitle("");
  };

  return (
    <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/15 pb-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <ListTodo className="w-5 h-5 text-cyan-400" />
            <span>Daily Mission Directives</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 font-mono-tabular">
            {activeCount} active · {tasks.length - activeCount} completed
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B1528] border border-slate-700/80">
            {(["all", "active", "completed"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                  filter === tab
                    ? "bg-cyan-500/20 text-cyan-200"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          {tasks.some((t) => t.completed) && (
            <button
              type="button"
              onClick={onClearCompleted}
              className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200 cursor-pointer"
            >
              Clear Completed
            </button>
          )}
        </div>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-12 gap-2.5"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a daily task or tell JARVIS via voice..."
          className="sm:col-span-6 bg-[#0B1528] border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70"
        />
        <select
          value={priority}
          onChange={(e) =>
            setPriority(e.target.value as "low" | "medium" | "high")
          }
          className="sm:col-span-2 bg-[#0B1528] border border-slate-700/80 rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400/70"
        >
          <option value="high">High Priority</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category"
          className="sm:col-span-2 bg-[#0B1528] border border-slate-700/80 rounded-lg px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400/70"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium hover:bg-cyan-500/30 disabled:opacity-40 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Task</span>
        </button>
      </form>

      {/* Task List */}
      <div className="space-y-2">
        {filteredTasks.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            No tasks in this view. Add a directive above or ask JARVIS to create one.
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-800 bg-[#0B1528]/80 hover:border-cyan-500/30 transition-colors"
            >
              <button
                type="button"
                onClick={() => onToggleTask(task.id)}
                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
              >
                {task.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-cyan-400/70 shrink-0" />
                )}
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium truncate ${
                      task.completed
                        ? "line-through text-slate-500"
                        : "text-slate-100"
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    <span
                      className={
                        task.priority === "high"
                          ? "text-rose-300"
                          : task.priority === "medium"
                          ? "text-amber-300"
                          : "text-slate-400"
                      }
                    >
                      {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
                    </span>
                    <span className="mx-1.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{task.category}</span>
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                aria-label="Delete task"
                className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
