import React, { useState } from "react";
import { authedFetch } from "../utils/api";
import { Sparkles, Loader2, Plus, CornerDownLeft } from "lucide-react";
import { Task } from "../types";

interface SmartCaptureProps {
  onTaskCaptured: (parsedTask: any) => void;
  isLoading: boolean;
}

export default function SmartCapture({ onTaskCaptured }: SmartCaptureProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await authedFetch("/api/gemini/parse-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userInput: input,
          currentTime: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error("Gemini parser failed to classify prompt");
      }

      const result = await response.json();
      if (!result.title) {
        throw new Error("Invalid structure returned");
      }

      onTaskCaptured(result);
      setInput("");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while connecting to the priority processor.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (text: string) => {
    setInput(text);
  };

  return (
    <div className="bg-[#0c1322] border border-slate-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden" id="smart-capture">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-3xl rounded-full" />
      
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-cyan-950 border border-cyan-800/40 rounded-lg">
          <Sparkles className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h3 className="font-semibold text-slate-100 flex items-center gap-2">Smart Capture</h3>
          <p className="text-xs text-slate-400">Describe a task in plain language; ZeroHour will partition, evaluate, and prioritize it.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="relative mb-4">
        <textarea
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='e.g., "Submit my ML assignment by Friday 6pm, plus I have a GDG workshop to prep for next week."'
          className="w-full pr-14 pl-4 py-3 bg-[#070b13] border border-slate-800 focus:border-cyan-500/85 focus:outline-none focus:ring-1 focus:ring-cyan-500/80 rounded-xl text-slate-100 text-sm placeholder:text-slate-600 transition duration-200 resize-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          id="btn-smart-submit"
          className="absolute right-3 bottom-3 p-2.5 bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-medium rounded-lg transition duration-200 cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/10"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <CornerDownLeft className="w-3.5 h-3.5 hidden sm:inline" />
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="mb-4 text-xs bg-red-950/40 border border-red-800/40 text-red-400 p-3 rounded-lg">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex items-center gap-3 py-1.5 px-3 bg-cyan-950/20 border border-cyan-900/45 text-cyan-400 text-xs rounded-lg animate-soft-pulse mb-3">
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          <span>ZeroHour AI is analyzing dependencies, extracting milestones, and establishing EIS-Priority values...</span>
        </div>
      )}

      {/* Quick Suggestions */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-2">
        <span className="text-xs text-slate-500 shrink-0 font-medium font-mono">DUMP SUGGESTIONS:</span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleSuggestionClick("Finish my Chemistry poster before 4pm tomorrow, need to sketch 3 layout drafts first")}
            className="text-[10px] sm:text-xs px-2.5 py-1 rounded-full bg-[#070b13] hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800/40 transition"
          >
            "Chemistry poster due tomorrow"
          </button>
          <button
            type="button"
            onClick={() => handleSuggestionClick("Review AWS architecture requirements by Wednesday at 3pm with developer team")}
            className="text-[10px] sm:text-xs px-2.5 py-1 rounded-full bg-[#070b13] hover:bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800/40 transition"
          >
            "Review AWS by Wednesday"
          </button>
        </div>
      </div>
    </div>
  );
}
