"use client";

import { useState } from "react";
import { Award, X, ShoppingBag, Wine } from "lucide-react";

export default function WineCard({ wine }) {
  const [isOpen, setIsOpen] = useState(false);

  const getTypeColorTag = (typeStr) => {
    const t = (typeStr || "").toLowerCase();
    if (t.includes("rosso") || t.includes("rossa") || t.includes("barolo") || t.includes("chianti") || t.includes("brunello") || t.includes("amarone")) {
      return { bg: "bg-[#721c24]", text: "text-[#e698a0]", label: "Rosso", border: "border-[#721c24]/40" };
    }
    if (t.includes("spumante") || t.includes("bollicine") || t.includes("prosecco") || t.includes("franciacorta") || t.includes("brut") || t.includes("champagne")) {
      return { bg: "bg-[#1f3a24]", text: "text-[#a3c9a8]", label: "Spumante", border: "border-[#1f3a24]/40" };
    }
    return { bg: "bg-[#4a4225]", text: "text-[#e6c594]", label: "Bianco", border: "border-[#4a4225]/40" };
  };

  const typeTag = getTypeColorTag(wine.type);

  const getQuantityBadge = (qty) => {
    if (qty <= 0) {
      return (
        <span className="px-2 py-0.5 rounded text-[9px] font-semibold tracking-wider uppercase bg-red-950/20 text-red-700 border border-red-800/30">
          Esaurito
        </span>
      );
    }
    if (qty === 1) {
      return (
        <span className="px-2 py-0.5 rounded text-[9px] font-semibold tracking-wider uppercase bg-amber-900/15 text-amber-800 border border-amber-700/30">
          Ultima Bottiglia
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded text-[9px] font-semibold tracking-wider uppercase bg-emerald-950/15 text-emerald-800 border border-emerald-800/30">
        {qty} Bottiglie
      </span>
    );
  };

  return (
    <>
      {/* Wine Card Label */}
      <div 
        onClick={() => setIsOpen(true)}
        className="wine-label-card cursor-pointer flex flex-col h-full group"
      >
        <div className="wine-label-inner relative">
          
          {/* Top Section */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8c745c]">
                {wine.region || "Italia"}
              </span>

              {/* Indicator Tag Tipologia (Rosso / Bianco / Spumante) */}
              <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full ${typeTag.bg} ${typeTag.text} border ${typeTag.border} shadow-sm`}>
                {typeTag.label}
              </span>
            </div>
            
            <h4 className="font-serif-title text-xl sm:text-2xl font-bold text-[#2b211b] leading-snug group-hover:text-[#721c24] transition-colors my-1">
              {wine.name}
            </h4>
            
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6d5b4b] mt-1">
              {wine.producer}
            </p>
          </div>

          {/* Divider with subtle ornament */}
          <div className="relative my-4 flex items-center justify-center">
            <div className="w-full border-t border-[#c5a880]/35"></div>
            <div className="absolute bg-[#FAF7F0] px-2 text-[#c5a880] text-[10px]">♦</div>
          </div>

          {/* Bottom Section */}
          <div className="flex justify-between items-end gap-3 text-xs text-[#524438] mt-auto">
            <div className="flex-1 min-w-0 pr-1">
              <span className="text-[11px] italic font-serif text-[#6b5847] leading-tight block">
                {wine.type}
              </span>
            </div>
            <span className="font-cinzel text-xs font-bold text-[#423428] bg-[#eae4d5] px-2 py-0.5 rounded border border-[#d6cbbe] shrink-0 self-end">
              {wine.vintage}
            </span>
          </div>

        </div>
      </div>

      {/* Detail Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-fade-in">
          
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-panel-luxury rounded-2xl p-6 sm:p-10 shadow-2xl text-[#f7f4eb]">
            
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full border border-[#c5a880]/30 text-[#c5a880] hover:text-[#f7f4eb] hover:bg-[#c5a880]/20 transition-all"
            >
              <X size={18} />
            </button>

            {/* Modal Header */}
            <div className="text-center mb-8 border-b border-[#c5a880]/20 pb-6">
              <span className="text-xs uppercase tracking-[0.25em] text-[#c5a880] font-medium">
                {wine.region}
              </span>
              
              <h2 className="font-serif-title text-3xl sm:text-4xl text-[#f7f4eb] my-2">
                {wine.name}
              </h2>
              
              <p className="text-xs uppercase tracking-[0.2em] text-[#d5cfc1] font-light">
                {wine.producer}
              </p>

              <div className="flex flex-wrap justify-center gap-2 mt-4">
                <span className={`text-xs px-3 py-1 rounded-full border ${typeTag.bg} ${typeTag.text} ${typeTag.border}`}>
                  {wine.type}
                </span>
                <span className="text-xs px-3 py-1 bg-[#282020] rounded-full border border-[#c5a880]/30 text-[#e6c594]">
                  Annata: {wine.vintage}
                </span>
                {wine.dosage && (
                  <span className="text-xs px-3 py-1 bg-[#721c24]/40 rounded-full border border-[#c5a880]/30 text-[#f7f4eb]">
                    Dosaggio: {wine.dosage}
                  </span>
                )}
              </div>
            </div>

            {/* Modal Body */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              
              {/* Technical Details */}
              <div className="space-y-5">
                {wine.grapes && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#c5a880] mb-1 font-medium">Uvaggio</h5>
                    <p className="text-[#d5cfc1] font-light leading-relaxed">{wine.grapes}</p>
                  </div>
                )}

                {wine.longevity && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#c5a880] mb-1 font-medium">Longevità consigliata</h5>
                    <p className="text-[#d5cfc1] font-light flex items-center gap-2">
                      <Award size={15} className="text-[#e6c594]" />
                      {wine.longevity}
                    </p>
                  </div>
                )}

                {wine.aromas && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#c5a880] mb-1 font-medium">Profumo e Sentori</h5>
                    <p className="text-[#d5cfc1] font-light italic leading-relaxed">
                      "{wine.aromas}"
                    </p>
                  </div>
                )}

                {wine.acquired && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#c5a880] mb-1 font-medium flex items-center gap-1.5">
                      <ShoppingBag size={14} /> Acquisto / Provenienza
                    </h5>
                    <p className="text-[#d5cfc1] font-light">{wine.acquired}</p>
                  </div>
                )}
              </div>

              {/* Pairings Panel */}
              <div className="space-y-5 bg-[#181212]/60 p-5 rounded-xl border border-[#c5a880]/20">
                <h4 className="font-serif-title text-lg text-[#e6c594] border-b border-[#c5a880]/20 pb-2 mb-3 flex items-center gap-2">
                  <Wine size={16} /> Abbinamenti consigliati
                </h4>

                {wine.pairingsFirst && (
                  <div>
                    <h5 className="text-[11px] uppercase tracking-wider text-[#c5a880] mb-1 font-medium">Primi Piatti</h5>
                    <p className="text-[#d5cfc1] font-light leading-relaxed">{wine.pairingsFirst}</p>
                  </div>
                )}

                {wine.pairingsSecond && (
                  <div>
                    <h5 className="text-[11px] uppercase tracking-wider text-[#c5a880] mb-1 font-medium">Secondi & Formaggi</h5>
                    <p className="text-[#d5cfc1] font-light leading-relaxed">{wine.pairingsSecond}</p>
                  </div>
                )}

                {!wine.pairingsFirst && !wine.pairingsSecond && (
                  <p className="text-xs text-[#bdae9c]/50 italic">Nessun abbinamento specifico inserito.</p>
                )}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="mt-8 pt-4 border-t border-[#c5a880]/20 flex justify-between items-center text-xs text-[#bdae9c]">
              <span>Scorta in cantina:</span>
              {getQuantityBadge(wine.quantity)}
            </div>

          </div>
        </div>
      )}
    </>
  );
}
