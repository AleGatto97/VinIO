"use client";

import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function LoginScreen({ onLoginSuccess }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      setError("Inserisci la password per sbloccare la cantina.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        onLoginSuccess();
      } else {
        setError(data.error || "Password non corretta. Riprova.");
      }
    } catch (err) {
      setError("Errore di connessione. Riprova più tardi.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="relative min-h-screen w-full flex items-center justify-center p-6 bg-cover bg-center"
      style={{ backgroundImage: "url('/wine_cellar_bg.png')" }}
    >
      {/* Dark vignette overlay for luxury feel and readability */}
      <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px]"></div>

      <div className="relative z-10 w-full max-w-md p-8 glass-panel animate-fade-in-up text-center border-t-2 border-t-[#c5a880]/30">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="cursive text-4xl sm:text-5xl text-[#c5a880] mb-2 drop-shadow-md">
            Selezione di vini
          </h1>
          <p className="text-sm font-light uppercase tracking-[0.2em] text-[#d5cfc1]/80">
            di Alessio Gatto
          </p>
          <div className="w-16 h-[1px] bg-[#c5a880]/40 mx-auto mt-6"></div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="text-left">
            <label className="block text-xs uppercase tracking-widest text-[#bdae9c] mb-2">
              Password di Accesso
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#bdae9c]/60">
                <Lock size={16} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Inserisci la password"
                className="wine-input w-full pl-10 pr-10"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#bdae9c]/60 hover:text-[#c5a880] transition-colors"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            
            {error && (
              <p className="mt-2 text-xs text-[#e05656] bg-[#e05656]/10 py-1.5 px-3 rounded border border-[#e05656]/20">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="wine-button-gold w-full flex items-center justify-center gap-2"
            disabled={isLoading}
          >
            {isLoading ? "Sblocco in corso..." : "Entra in Cantina"}
          </button>
        </form>

        {/* Footer info */}
        <div className="mt-8 text-[11px] text-[#bdae9c]/40 font-light">
          Accesso riservato. I dati si sincronizzano in tempo reale da Google Drive.
        </div>
      </div>
    </div>
  );
}
