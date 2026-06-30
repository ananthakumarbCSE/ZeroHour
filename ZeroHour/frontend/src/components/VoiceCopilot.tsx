import React, { useState, useEffect } from "react";
import { authedFetch } from "../utils/api";
import { Mic, MicOff, Volume2, VolumeX, ShieldAlert, Sparkles, Loader2 } from "lucide-react";
import { Task } from "../types";

interface VoiceCopilotProps {
  tasks: Task[];
  currentTime: string;
  onVoiceAction: (actionType: string, payload: any) => void;
}

export default function VoiceCopilot({ tasks, currentTime, onVoiceAction }: VoiceCopilotProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [aiResponse, setAiResponse] = useState("Tap the microphone to request updates or review critical blocks.");
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // Web Speech Recognition Fallback setup
  const [recognition, setRecognition] = useState<any | null>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
        setTranscript("Listening...");
      };

      rec.onresult = async (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        await processVoiceTranscript(text);
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsListening(false);
        setTranscript("Failed to capture speech. Try speaking again.");
      };

      rec.onend = () => {
        setIsListening(false);
      };

      setRecognition(rec);
    }
  }, [tasks]);

  const toggleListening = () => {
    if (!recognition) {
      // Simulating when Web Speech API is not supported in the sandbox iframe environment
      simulateSandboxVoice();
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      try {
        recognition.start();
      } catch (err) {
        console.error("Failed to start recognition:", err);
        simulateSandboxVoice();
      }
    }
  };

  const speakBack = (text: string) => {
    if (!voiceEnabled) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = 1.0;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const processVoiceTranscript = async (text: string) => {
    setLoading(true);
    try {
      const res = await authedFetch("/api/gemini/voice-copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: text,
          tasks,
          currentTime
        })
      });

      if (!res.ok) {
        throw new Error("Voice gateway offline");
      }

      const result = await res.json();
      setAiResponse(result.spokenResponse);
      speakBack(result.spokenResponse);

      // Handle custom modifier action from voice
      if (result.action && result.action.type !== "none") {
        onVoiceAction(result.action.type, {
          title: result.action.taskTitle || "New Voice Task",
          taskId: result.action.taskId,
          pushHours: result.action.deadlinePushHours || 3
        });
      }
    } catch (err) {
      console.error(err);
      const fallbackMsg = "Could not reach co-pilot. I recommend focusing on the Machine Learning Assignment due in 2 hours.";
      setAiResponse(fallbackMsg);
      speakBack(fallbackMsg);
    } finally {
      setLoading(false);
    }
  };

  // Simulating voice commands for visual demo / iframe robustness
  const simulateVoicePrompt = async (simulatedText: string) => {
    setTranscript(simulatedText);
    await processVoiceTranscript(simulatedText);
  };

  const simulateSandboxVoice = () => {
    setIsListening(true);
    setTranscript("Simulating voice tap...");
    setTimeout(() => {
      const prompts = [
        "What should I work on right now?",
        "Push my essay deadline, I am stuck",
        "Add a gym workout tonight at 8 PM"
      ];
      const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
      simulateVoicePrompt(randomPrompt);
    }, 1500);
  };

  return (
    <div className="bg-[#161B22] border border-slate-800 rounded-2xl p-5 flex flex-col items-center justify-between text-center relative overflow-hidden h-full" id="voice-copilot">
      <div className="absolute top-2 right-2 z-10">
        <button
          onClick={() => setVoiceEnabled(!voiceEnabled)}
          className={`p-1.5 rounded-lg border transition ${
            voiceEnabled ? "border-cyan-800/40 text-cyan-400 bg-cyan-950/20" : "border-slate-800 text-slate-500 bg-slate-900"
          }`}
          title={voiceEnabled ? "Mute Voice Synthesis" : "Unmute Voice Synthesis"}
        >
          {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
      </div>

      <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-1">Voice Co-Pilot</label>
      
      <div className="relative my-4 flex items-center justify-center">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
          isListening ? "bg-amber-500/10 border border-amber-500/35" : "bg-cyan-500/10 border border-cyan-500/30"
        }`}>
          <button
            onClick={toggleListening}
            id="btn-voice-mic"
            className={`w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition shadow-lg ${
              isListening ? "bg-amber-500 text-black hover:bg-amber-400 animate-pulse" : "bg-cyan-500 text-black hover:bg-cyan-400"
            }`}
          >
            {isListening ? <MicOff className="w-6 h-6 animate-spin" /> : <Mic className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <div className="w-full flex-grow flex flex-col h-20 justify-center">
        <div className="text-[10px] text-slate-500 font-mono mb-1 truncate px-2">
          {transcript ? `"${transcript}"` : "Tap mic to speak"}
        </div>
        <p className="text-xs text-slate-300 font-medium leading-relaxed px-1">
          {loading ? (
            <span className="flex items-center justify-center gap-1.5 text-cyan-400 animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Processing voice logic...
            </span>
          ) : (
            aiResponse
          )}
        </p>
      </div>

      {/* Voice Sound Waves visualization */}
      <div className="mt-4 flex items-center justify-center gap-1.5 h-8 select-none w-full">
        {[...Array(12)].map((_, i) => (
          <span 
            key={i} 
            className="voice-wave-bar" 
            style={{
              animationDelay: `${i * 0.08}s`,
              animationDuration: isListening ? '0.5s' : loading ? '0.3s' : '0s',
              opacity: isListening || loading ? 1 : 0.25,
              height: isListening || loading ? undefined : '4px',
              backgroundColor: isListening ? '#f59e0b' : '#06b6d4',
              boxShadow: isListening ? '0 0 10px rgba(245, 158, 11, 0.6)' : loading ? '0 0 10px rgba(6, 182, 212, 0.6)' : 'none'
            }}
          />
        ))}
      </div>

      {/* Interactive Quick triggers for demo */}
      <div className="w-full mt-4 pt-3 border-t border-slate-800/80">
        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block mb-1">PROMPT PRESETS</span>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => simulateVoicePrompt("What should I work on right now?")}
            className="text-[10px] bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 p-1.5 rounded transition truncate"
          >
            What to work on?
          </button>
          <button
            onClick={() => simulateVoicePrompt("delay my ML assignment deadline by 5 hours")}
            className="text-[10px] bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 p-1.5 rounded transition truncate"
          >
            Delay ML by 5h
          </button>
        </div>
      </div>
    </div>
  );
}
