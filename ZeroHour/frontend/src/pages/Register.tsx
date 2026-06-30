import React, { useState, useEffect } from "react";
import { Sparkles, Mail, Lock, User, UserPlus, Github, Loader2 } from "lucide-react";
import NeuralParticles from "../components/NeuralParticles";
import { api } from "../utils/api";

interface RegisterProps {
  onRegisterSuccess: (username: string) => void;
  onNavigateToLogin: () => void;
}

export default function Register({ onRegisterSuccess, onNavigateToLogin }: RegisterProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Password strength validation
  const [strength, setStrength] = useState(0);
  const [strengthText, setStrengthText] = useState("Weak");
  const [strengthColor, setStrengthColor] = useState("bg-rose-500");

  useEffect(() => {
    let score = 0;
    if (!password) {
      setStrength(0);
      setStrengthText("Weak");
      setStrengthColor("bg-rose-500");
      return;
    }
    if (password.length >= 6) score += 1;
    if (password.length >= 10) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    setStrength(score);

    if (score <= 2) {
      setStrengthText("Weak");
      setStrengthColor("bg-rose-500");
    } else if (score <= 4) {
      setStrengthText("Moderate");
      setStrengthColor("bg-amber-500");
    } else {
      setStrengthText("Strong AI Secure");
      setStrengthColor("bg-emerald-500");
    }
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please fill out all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await api.register(name, email, password);
      onRegisterSuccess(user.name);
    } catch (err: any) {
      setError(err.message || "Registration failed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden select-none">
      {/* Background drifting neural particles */}
      <NeuralParticles />

      {/* Floating ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Register Card */}
      <div className="w-full max-w-md relative z-10 bg-[#070b13]/70 backdrop-blur-xl border border-[#1e293b]/70 rounded-3xl p-8 shadow-2xl shadow-black/80">
        
        {/* Logo and Greeting */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-tr from-cyan-500 to-indigo-500 rounded-2xl flex items-center justify-center font-black text-black shadow-lg shadow-cyan-500/25 mb-4 hover:scale-105 transition-transform duration-300">
            0H
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Sign Up
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Create your account to get started.
          </p>
        </div>

        {error && (
          <div className="mb-5 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 p-3.5 rounded-xl font-medium">
            {error}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-1.5 font-bold">Your Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Anantha Kumar"
                className="w-full pl-11 pr-4 py-2.5 bg-[#05080e]/60 border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 rounded-xl text-slate-100 text-sm placeholder:text-slate-650 transition"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-1.5 font-bold">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@zerohour.ai"
                className="w-full pl-11 pr-4 py-2.5 bg-[#05080e]/60 border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 rounded-xl text-slate-100 text-sm placeholder:text-slate-650 transition"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-1.5 font-bold">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-2.5 bg-[#05080e]/60 border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 rounded-xl text-slate-100 text-sm placeholder:text-slate-650 transition"
              />
            </div>
            
            {/* Strength indicator */}
            {password && (
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-[9px] font-mono">
                  <span className="text-slate-500 uppercase tracking-wider">Password Strength:</span>
                  <span className={strength <= 2 ? "text-rose-400" : strength <= 4 ? "text-amber-400" : "text-emerald-450"}>{strengthText}</span>
                </div>
                <div className="h-1 w-full bg-slate-900 rounded-full overflow-hidden flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-full flex-grow transition-all duration-300 ${
                        i < strength ? strengthColor : "bg-slate-800"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-1.5 font-bold">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-2.5 bg-[#05080e]/60 border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 rounded-xl text-slate-100 text-sm placeholder:text-slate-655 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-450 hover:to-indigo-450 disabled:opacity-50 text-black font-extrabold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/10 mt-6"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="relative my-5 text-center">
          <hr className="border-[#1e293b]/55" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 bg-[#0c1322] text-[9px] font-mono text-slate-500 uppercase tracking-widest">
            Or continue with
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onRegisterSuccess("Google_User")}
            className="flex items-center justify-center gap-2 py-2 bg-slate-900 border border-[#1e293b] hover:bg-slate-800 text-slate-200 rounded-xl transition text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Google Join
          </button>
          <button
            type="button"
            onClick={() => onRegisterSuccess("GitHub_User")}
            className="flex items-center justify-center gap-2 py-2 bg-slate-900 border border-[#1e293b] hover:bg-slate-800 text-slate-200 rounded-xl transition text-xs font-semibold cursor-pointer"
          >
            <Github className="w-3.5 h-3.5 text-indigo-400" /> GitHub Join
          </button>
        </div>

        {/* Login links */}
        <div className="mt-6 text-center text-xs text-slate-400">
          Already have an account?{" "}
          <button
            onClick={onNavigateToLogin}
            className="text-cyan-400 hover:text-cyan-300 font-bold transition hover:underline"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
