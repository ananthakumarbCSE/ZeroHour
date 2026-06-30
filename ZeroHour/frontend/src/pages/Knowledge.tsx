import React, { useState } from "react";
import { BookOpen, Search, Plus, Sparkles, FileText, ArrowRight, Brain } from "lucide-react";

interface Note {
  id: string;
  title: string;
  category: string;
  content: string;
  summary?: string;
  links: string[];
}

export default function Knowledge() {
  const [notes, setNotes] = useState<Note[]>([
    {
      id: "note-1",
      title: "Hyperparameter Optimization in ML",
      category: "Academics",
      content: "Hyperparameters are set before training. Grid search scans a specific grid of parameters. Random search selects parameters randomly. Bayesian optimization models the function probabilistically using Gaussian processes to find the best settings efficiently.",
      summary: "Compares Grid Search, Random Search, and Bayesian Optimization for optimal validation score tuning.",
      links: ["Master ML Classification", "Academics Project Sync"]
    },
    {
      id: "note-2",
      title: "Interactive Canvas drag-and-drop mechanics",
      category: "Work",
      content: "Custom infinite zoom-pan canvas is implemented by listening to mouseDown and wheel gestures. MouseMove computes clientX deltas relative to container rects, shifting translate(x,y) transformations. CSS scale computes zoom limits (0.3 to 2.0).",
      summary: "Design notes for configuring cursor-grabbing transformations and grid visibility metrics.",
      links: ["Vibe2Ship Hackathon Sprint"]
    }
  ]);

  const [selectedNote, setSelectedNote] = useState<Note | null>(notes[0]);
  const [search, setSearch] = useState("");
  
  // Note addition inputs
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Academics");
  const [newContent, setNewContent] = useState("");

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      content: newContent,
      summary: newContent.substring(0, 80) + "...",
      links: ["General"]
    };

    setNotes([newNote, ...notes]);
    setSelectedNote(newNote);
    setNewTitle("");
    setNewContent("");
    setShowAddForm(false);
  };

  const filteredNotes = notes.filter(n => 
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase()) ||
    n.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-grow flex flex-col space-y-6 select-none p-2 h-full overflow-y-auto">
      
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Semantic Memory Hub
          </h2>
          <p className="text-xs text-slate-500">Store lecture notes, sketch designs, and links resource nodes.</p>
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-3 py-1.5 bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-extrabold rounded-xl flex items-center gap-1.5 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> {showAddForm ? "Cancel Add" : "Log Note"}
        </button>
      </div>

      {/* Note Adder Form */}
      {showAddForm && (
        <form onSubmit={handleCreateNote} className="bg-[#0c1322] border border-[#1e293b]/70 p-5 rounded-2xl space-y-4 shadow-xl max-w-lg">
          <div className="flex gap-4">
            <div className="flex-grow">
              <label className="text-[9px] font-mono text-slate-550 block mb-1">Note Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Bayesian networks logic..."
                className="w-full px-3 py-2 bg-[#05080e] border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-[9px] font-mono text-slate-550 block mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="bg-[#05080e] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
              >
                <option value="Academics">Academics</option>
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[9px] font-mono text-slate-555 block mb-1">Content Body</label>
            <textarea
              rows={4}
              required
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Paste research references or note text here..."
              className="w-full px-3 py-2 bg-[#05080e] border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 resize-none"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black text-xs font-black rounded-xl cursor-pointer transition shadow-lg shadow-cyan-500/10"
          >
            Commit Note Synapse
          </button>
        </form>
      )}

      {/* Main split display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-grow">
        
        {/* Left Side: Note List & Search (cols 5) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Semantic note search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0c1322] border border-[#1e293b]/60 rounded-xl text-slate-250 placeholder:text-slate-600 text-xs focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block">Stored Resources</span>

          <div className="space-y-2 overflow-y-auto max-h-[380px] pr-1">
            {filteredNotes.length === 0 ? (
              <p className="text-xs text-slate-600 italic text-center py-8">No matching logs found.</p>
            ) : (
              filteredNotes.map(n => {
                const isSel = selectedNote?.id === n.id;
                return (
                  <div
                    key={n.id}
                    onClick={() => setSelectedNote(n)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSel 
                        ? "bg-slate-900/60 border-cyan-500/50" 
                        : "bg-[#0c1322] border-slate-900 hover:border-slate-800"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[9px] font-mono text-cyan-400 uppercase">{n.category}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-200 line-clamp-1 leading-snug">{n.title}</h4>
                    <p className="text-[10.5px] text-slate-500 line-clamp-2 leading-relaxed mt-1">{n.content}</p>
                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Right Side: Detailed Note View (cols 7) */}
        {selectedNote ? (
          <div className="lg:col-span-7">
            <div className="bg-[#0c1322] border border-[#1e293b]/55 rounded-3xl p-5 shadow-lg space-y-4">
              
              <div className="pb-3 border-b border-slate-800/80 mb-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase font-bold">{selectedNote.category} LOG</span>
                <h3 className="text-sm font-bold text-white mt-1 leading-snug">{selectedNote.title}</h3>
              </div>

              {/* Note Content */}
              <div className="text-xs text-slate-350 leading-relaxed font-medium select-text whitespace-pre-wrap py-2">
                {selectedNote.content}
              </div>

              {/* AI Auto-Generated Summary */}
              {selectedNote.summary && (
                <div className="p-4 bg-[#05080e] border border-slate-900 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2 text-cyan-450 font-mono text-[9px] font-black uppercase tracking-wider">
                    <Brain className="w-3.5 h-3.5 text-cyan-400" /> AI Synapse Digest
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
                    {selectedNote.summary}
                  </p>
                </div>
              )}

              {/* Resource Link Nodes */}
              {selectedNote.links && selectedNote.links.length > 0 && (
                <div className="pt-3 border-t border-slate-800/80">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono block mb-2">Linked Synaptic Nodes</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedNote.links.map(l => (
                      <span key={l} className="text-[9px] font-mono text-cyan-400 bg-cyan-950/20 px-2 py-0.5 border border-cyan-900/25 rounded-lg font-bold">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        ) : (
          <div className="lg:col-span-7 flex items-center justify-center py-24 text-slate-650 text-xs italic">Select a semantic note block to inspect contents.</div>
        )}

      </div>

    </div>
  );
}
