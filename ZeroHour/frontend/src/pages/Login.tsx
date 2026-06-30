import React, { useState } from "react";
import { Sparkles, Mail, Lock, LogIn, Github, Loader2 } from "lucide-react";
import NeuralParticles from "../components/NeuralParticles";
import { api } from "../utils/api";

interface LoginProps {
  onLoginSuccess: (username: string) => void;
  onNavigateToRegister: () => void;
}

export default function Login({ onLoginSuccess, onNavigateToRegister }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password.trim()) {
      setError("Please fill out all credentials.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await api.login(email, password);
      onLoginSuccess(user.name);
    } catch (err: any) {
      setError(err.message || "Login failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = (provider: string) => {
    onLoginSuccess(`${provider}_user`);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden select-none">
      {/* Background drifting neural particles */}
      <NeuralParticles />

      {/* Floating ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Login Card */}
      <div className="w-full max-w-md relative z-10 bg-[#070b13]/70 backdrop-blur-xl border border-[#1e293b]/70 rounded-3xl p-8 shadow-2xl shadow-black/80">
        
        {/* Logo and Greeting */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-tr from-cyan-500 to-indigo-500 rounded-2xl flex items-center justify-center font-black text-black shadow-lg shadow-cyan-500/25 mb-4 hover:scale-105 transition-transform duration-300">
            0H
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Welcome to ZeroHour
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Log in to your workspace.
          </p>
        </div>

        {error && (
          <div className="mb-5 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 p-3.5 rounded-xl font-medium">
            {error}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2 font-bold">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@zerohour.ai"
                className="w-full pl-11 pr-4 py-3 bg-[#05080e]/60 border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 rounded-xl text-slate-100 text-sm placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2 font-bold">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-[#05080e]/60 border border-[#1e293b] focus:border-cyan-500/80 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 rounded-xl text-slate-100 text-sm placeholder:text-slate-600 transition"
              />
            </div>
          </div>

          {/* Remember me & Forgot Pass */}
          <div className="flex justify-between items-center text-xs">
            <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#1e293b] text-cyan-500 focus:ring-0 focus:ring-offset-0 bg-[#05080e] w-3.5 h-3.5"
              />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              className="text-cyan-400 hover:text-cyan-300 transition hover:underline font-medium"
              onClick={() => alert("A password reset link has been sent to your email.")}
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 text-black font-extrabold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/10 mt-6"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            {isLoading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <div className="relative my-6 text-center">
          <hr className="border-[#1e293b]/55" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 bg-[#0c1322] text-[9px] font-mono text-slate-500 uppercase tracking-widest">
            Or continue with
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleOAuthLogin("Google")}
            className="flex items-center justify-center gap-2 py-2.5 bg-slate-900 border border-[#1e293b] hover:bg-slate-800 text-slate-200 rounded-xl transition text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Google Auth
          </button>
          <button
            type="button"
            onClick={() => handleOAuthLogin("GitHub")}
            className="flex items-center justify-center gap-2 py-2.5 bg-slate-900 border border-[#1e293b] hover:bg-slate-800 text-slate-200 rounded-xl transition text-xs font-semibold cursor-pointer"
          >
            <Github className="w-3.5 h-3.5 text-indigo-400" /> GitHub Auth
          </button>
        </div>

        {/* Sign up links */}
        <div className="mt-8 text-center text-xs text-slate-400">
          Don't have an account?{" "}
          <button
            onClick={onNavigateToRegister}
            className="text-cyan-400 hover:text-cyan-300 font-bold transition hover:underline"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
