import { useState } from "react";
import { Calculator, Delete, Sparkles } from "lucide-react";

interface CalculatorModuleProps {
  onAskJarvisMath: (question: string) => void;
}

interface CalcHistoryEntry {
  expression: string;
  result: string;
}

// Safe recursive-descent mathematical expression evaluator (no eval / Function)
function evaluateMathExpression(raw: string): number {
  const sanitized = raw
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/\s+/g, "");

  if (!sanitized) throw new Error("Empty expression");

  let pos = 0;
  const peek = () => sanitized[pos] ?? "";
  const consume = () => sanitized[pos++] ?? "";

  function parseExpression(): number {
    let left = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const right = parseTerm();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = consume();
      const right = parsePower();
      if (op === "*") left *= right;
      else if (op === "/") {
        if (right === 0) throw new Error("Division by zero");
        left /= right;
      } else {
        left %= right;
      }
    }
    return left;
  }

  function parsePower(): number {
    let base = parseUnary();
    if (peek() === "^") {
      consume();
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek() === "-") {
      consume();
      return -parseUnary();
    }
    if (peek() === "+") {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (peek() === "(") {
      consume();
      const val = parseExpression();
      if (consume() !== ")") throw new Error("Mismatched parentheses");
      return val;
    }

    if (/[0-9.]/.test(peek())) {
      let numStr = "";
      while (/[0-9.]/.test(peek())) numStr += consume();
      const val = Number(numStr);
      if (Number.isNaN(val)) throw new Error("Invalid number");
      return val;
    }

    if (/[a-zA-Z]/.test(peek())) {
      let ident = "";
      while (/[a-zA-Z]/.test(peek())) ident += consume();
      const lower = ident.toLowerCase();
      if (lower === "pi") return Math.PI;
      if (lower === "e") return Math.E;

      if (consume() !== "(") throw new Error(`Expected '(' after ${ident}`);
      const arg = parseExpression();
      if (consume() !== ")") throw new Error(`Expected ')' after ${ident} argument`);

      switch (lower) {
        case "sin":
          return Math.sin((arg * Math.PI) / 180);
        case "cos":
          return Math.cos((arg * Math.PI) / 180);
        case "tan":
          return Math.tan((arg * Math.PI) / 180);
        case "sqrt":
          if (arg < 0) throw new Error("Negative square root");
          return Math.sqrt(arg);
        case "log":
          if (arg <= 0) throw new Error("Invalid logarithm input");
          return Math.log10(arg);
        case "ln":
          if (arg <= 0) throw new Error("Invalid natural log input");
          return Math.log(arg);
        case "abs":
          return Math.abs(arg);
        default:
          throw new Error(`Unknown function: ${ident}`);
      }
    }

    throw new Error("Syntax error");
  }

  const result = parseExpression();
  if (pos < sanitized.length) throw new Error("Unexpected trailing characters");
  if (!Number.isFinite(result)) throw new Error("Result out of range");
  return result;
}

export function CalculatorModule({ onAskJarvisMath }: CalculatorModuleProps) {
  const [expression, setExpression] = useState("");
  const [output, setOutput] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<CalcHistoryEntry[]>([]);
  const [aiPrompt, setAiPrompt] = useState("");

  const appendToken = (token: string) => {
    setError(null);
    setExpression((prev) => prev + token);
  };

  const calculate = () => {
    if (!expression.trim()) return;
    try {
      const value = evaluateMathExpression(expression);
      const formatted = Number.isInteger(value)
        ? String(value)
        : Number(value.toPrecision(10)).toString();
      setOutput(formatted);
      setError(null);
      setHistory((prev) => [
        { expression, result: formatted },
        ...prev.slice(0, 9),
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid expression");
    }
  };

  const buttons = [
    ["sin(", "cos(", "tan(", "sqrt("],
    ["log(", "ln(", "^", "π"],
    ["(", ")", "%", "÷"],
    ["7", "8", "9", "×"],
    ["4", "5", "6", "-"],
    ["1", "2", "3", "+"],
    ["0", ".", "e", "="],
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Main Scientific Calculator */}
      <div className="lg:col-span-2 rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-cyan-500/15 pb-3">
          <h2 className="font-display text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-cyan-400" />
            <span>Scientific Computation Core</span>
          </h2>
          <span className="text-xs font-mono text-slate-400">Degrees · Exact Precision</span>
        </div>

        {/* Display */}
        <div className="p-4 rounded-xl border border-cyan-500/25 bg-[#040913] space-y-2">
          <input
            type="text"
            value={expression}
            onChange={(e) => {
              setError(null);
              setExpression(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                calculate();
              }
            }}
            placeholder="Type expression e.g. sqrt(144) + sin(30) * 10"
            className="w-full bg-transparent text-right font-mono-tabular text-sm text-cyan-300/90 placeholder:text-slate-600 focus:outline-none"
          />
          <div className="text-right font-mono-tabular text-3xl font-bold text-slate-100 truncate">
            {error ? <span className="text-sm text-rose-400">{error}</span> : output}
          </div>
        </div>

        {/* Utility row */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setExpression("");
              setOutput("0");
              setError(null);
            }}
            className="py-2 rounded-lg border border-slate-700 bg-[#0B1528] text-xs font-medium text-slate-300 hover:border-rose-400/50 hover:text-rose-200 transition-colors cursor-pointer"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={() => setExpression((prev) => prev.slice(0, -1))}
            className="py-2 rounded-lg border border-slate-700 bg-[#0B1528] text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Delete className="w-3.5 h-3.5" />
            <span>Backspace</span>
          </button>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-2">
          {buttons.flat().map((btn) => {
            const isEquals = btn === "=";
            const isOp = ["+", "-", "×", "÷", "^", "%"].includes(btn);
            return (
              <button
                key={btn}
                type="button"
                onClick={() => (isEquals ? calculate() : appendToken(btn))}
                className={`py-3 rounded-lg font-mono-tabular text-sm font-medium border transition-colors cursor-pointer ${
                  isEquals
                    ? "bg-cyan-500/25 border-cyan-400 text-cyan-100 hover:bg-cyan-500/35"
                    : isOp
                    ? "bg-cyan-500/10 border-cyan-500/25 text-cyan-200 hover:bg-cyan-500/20"
                    : "bg-[#0B1528] border-slate-700/80 text-slate-200 hover:border-cyan-500/40"
                }`}
              >
                {btn}
              </button>
            );
          })}
        </div>
      </div>

      {/* History & AI Math Solver */}
      <div className="space-y-5">
        <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-cyan-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Ask JARVIS to Solve</span>
          </h3>
          <p className="text-xs text-slate-400">
            Need calculus, algebra, or word-problem steps? Send directly to JARVIS AI.
          </p>
          <textarea
            rows={3}
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="e.g., Solve quadratic equation 2x^2 - 7x + 3 = 0 step by step"
            className="w-full bg-[#0B1528] border border-slate-700/80 rounded-lg p-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/70 resize-none"
          />
          <button
            type="button"
            onClick={() => {
              const q = aiPrompt.trim() || expression.trim();
              if (!q) return;
              onAskJarvisMath(`Solve and explain step by step: ${q}`);
            }}
            disabled={!aiPrompt.trim() && !expression.trim()}
            className="w-full py-2.5 rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-100 text-xs font-medium hover:bg-cyan-500/30 disabled:opacity-40 cursor-pointer"
          >
            Solve with JARVIS AI
          </button>
        </div>

        <div className="rounded-xl border border-cyan-500/20 bg-[#070E1B]/85 p-5 space-y-3">
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Recent Computations
          </h3>
          {history.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              No computations recorded yet.
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {history.map((item, idx) => (
                <button
                  key={`${item.expression}-${idx}`}
                  type="button"
                  onClick={() => {
                    setExpression(item.expression);
                    setOutput(item.result);
                  }}
                  className="w-full text-left p-2.5 rounded-lg border border-slate-800 bg-[#0B1528]/80 hover:border-cyan-500/35 transition-colors cursor-pointer"
                >
                  <p className="text-xs font-mono-tabular text-slate-400 truncate">
                    {item.expression}
                  </p>
                  <p className="text-sm font-mono-tabular font-semibold text-cyan-200 mt-0.5">
                    = {item.result}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
