"use client";

import { useState } from "react";
import { Lock, Wine, Sparkles } from "lucide-react";

export default function LoginScreen({ onLoginSuccess }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-[#type]": "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // Salviamo il token anche nel localStorage come garanzia lato client
        if (typeof window !== "undefined") {
          localStorage.setItem("vinio_auth", "authenticated");
        }
        onLoginSuccess();
      } else {
        setError(true);
      }
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background Glow Overlay */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#721c24]/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Glass Panel */}
      <div className="relative w-full max-w-md glass-panel-luxury p-8 sm:p-10 rounded-2xl shadow-2xl space-y-8 animate-fade-in">
        
        {/* Header Icon & Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex p-3.5 rounded-2xl bg-[#281f1d] border border-[#c5a880]/30 text-[#c5a880] shadow-lg my-1">
            <Wine size={32} />
          </div>
          
          <h1 className="font-serif-title text-3xl font-bold text-[#f7f4eb] tracking-tight">
            Cantina VinIO
          </h1>
          
          <p className="text-xs text-[#c5a880] tracking-widest uppercase font-medium">
            Collezione Privata Alessio Gatto
          </p>
        </div>

        {/* Form Access */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#bdae9c] font-medium block text-center">
              Inserisci la password di accesso
            </label>
            
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c5a880]/60" size={16} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-4 py-3 text-sm text-center tracking-widest rounded-xl glass-input placeholder-[#bdae9c]/30"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-400 bg-red-950/30 border border-red-800/40 p-2.5 rounded-lg text-center font-medium animate-pulse">
              Password errata. Riprova.
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#c5a880] to-[#e6c594] text-[#1a1414] font-semibold text-xs uppercase tracking-widest rounded-xl shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span>Verifico...</span>
            ) : (
              <>
                <Sparkles size={15} /> Entra in Cantina
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[#c5a880]/15 text-center">
          <p className="text-[10px] text-[#bdae9c]/50 tracking-wider">
            ACCESSO RISERVATO • VINIO PRIVATE CELLAR
          </p>
        </div>

      </div>
    </div>
  );
}
