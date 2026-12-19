"use client";

import { LogOut, Wine, MapPin, Layers } from "lucide-react";
import { CELLARS } from "@/lib/wines";
import { BASE_PATH } from "@/lib/basePath";

// Prima schermata dopo l'accesso: scelta tra le cantine (Firenze / Sanremo).
export default function CellarSelector({ allData, onSelectCellar, onLogout }) {
  const countOf = (key) => {
    const d = allData?.[key];
    return d ? (d.rossi?.length || 0) + (d.bianchi?.length || 0) + (d.spumanti?.length || 0) : 0;
  };

  const cellars = [
    { key: "firenze", bgImage: "firenze-skyline.jpg", shade: "from-[#28070c]/70 via-[#28070c]/20", subtitle: "Rossi · Bianchi · Spumanti", color: "from-[#4a0e17] to-[#28070c]" },
    { key: "sanremo", bgImage: "sanremo-palma.jpg", shade: "from-[#0e161b]/70 via-[#0e161b]/20", subtitle: "Rossi · Bianchi · Spumanti", color: "from-[#1c2a33] to-[#0e161b]" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-in">
      <div className="flex justify-between items-center pb-6 border-b border-[#c5a880]/20">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#281f1d] border border-[#c5a880]/30 text-[#c5a880]">
            <Wine size={24} />
          </div>
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c5a880]">
              Collezione Privata
            </span>
            <p className="text-xs text-[#bdae9c]">Gestione Cantina Vini</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-widest font-medium bg-[#1e1919] hover:bg-[#2e2323] text-[#bdae9c] hover:text-[#f7f4eb] border border-[#c5a880]/20 hover:border-[#c5a880]/40 transition-all"
        >
          <LogOut size={14} /> Esci
        </button>
      </div>

      <div className="text-center space-y-3 pt-4">
        <h1 className="font-serif-title text-3xl sm:text-5xl text-[#f7f4eb] tracking-tight leading-snug font-normal">
          Seleziona la cantina
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {cellars.map(({ key, bgImage, shade, subtitle, color }) => {
          const count = countOf(key);
          return (
            <div
              key={key}
              onClick={() => onSelectCellar(key)}
              className={`group cursor-pointer rounded-2xl p-7 bg-gradient-to-b ${color} border border-[#c5a880]/20 group-hover:border-[#c5a880] hover:border-[#c5a880]/60 shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-black/70 flex flex-col justify-between gap-8 relative overflow-hidden`}
            >
              {bgImage && (
                <>
                  <div
                    className="absolute inset-0 bg-cover bg-right-bottom opacity-90 group-hover:opacity-100 transition-opacity pointer-events-none"
                    style={{ backgroundImage: `url(${BASE_PATH}/${bgImage})` }}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-r ${shade} to-transparent pointer-events-none`} />
                </>
              )}
              <div className="flex justify-between items-center relative z-10">
                <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-[#e6c594]">
                  <MapPin size={24} />
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-black/40 text-[#f7f4eb] border border-white/10 flex items-center gap-1">
                  <Layers size={11} className="opacity-70" />
                  {count} {count === 1 ? "Etichetta" : "Etichette"}
                </span>
              </div>
              <div className="relative z-10">
                <h2 className="font-serif-title text-3xl font-bold text-[#f7f4eb]">{CELLARS[key].label}</h2>
                <p className="text-xs text-[#bdae9c] font-light mt-1">{subtitle}</p>
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-[#c5a880] group-hover:translate-x-1 transition-transform relative z-10">
                Entra in cantina →
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
