"use client";

import { useState } from "react";
import { Compass, Calendar, Award, Info, X, MapPin, Search, ShoppingBag } from "lucide-react";

export default function WineCard({ wine }) {
  const [isOpen, setIsOpen] = useState(false);

  const getQuantityBadge = (qty) => {
    if (qty <= 0) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-medium bg-[#e05656]/10 text-[#e05656] border border-[#e05656]/20">
          Terminato
        </span>
      );
    }
    if (qty === 1) {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-medium bg-[#e67e22]/10 text-[#e67e22] border border-[#e67e22]/20 animate-pulse">
          Ultima rimasta!
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-medium bg-[#27ae60]/10 text-[#27ae60] border border-[#27ae60]/20">
        {qty} Bottiglie
      </span>
    );
  };

  return (
    <>
      {/* Label styled card */}
      <div 
        onClick={() => setIsOpen(true)}
        className="wine-label-card cursor-pointer flex flex-col h-full justify-between"
      >
        <div className="wine-label-card-inner-border flex flex-col justify-between h-full">
          
          {/* Card Top */}
          <div className="space-y-2">
            <div className="flex justify-between items-start gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#bdae9c]">
                {wine.region}
              </span>
              {getQuantityBadge(wine.quantity)}
            </div>
            
            <h4 className="cursive text-2xl font-bold text-[#3d271d] leading-tight pt-1 group-hover:text-[#5c0612] transition-colors">
              {wine.name}
            </h4>
            
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6d5e53]">
              {wine.producer}
            </p>
          </div>

          {/* Card Bottom */}
          <div className="border-t border-[#c5a880]/30 mt-6 pt-3 flex justify-between items-center text-xs text-[#6d5e53]">
            <span className="font-light truncate max-w-[150px]">
              {wine.type}
            </span>
            <span className="font-semibold text-[#8a725d] bg-[#f0ede4] px-2 py-0.5 rounded border border-[#dfdad0]">
              {wine.vintage}
            </span>
          </div>

        </div>
      </div>

      {/* Modal - Elegant Wine Sheet Details */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-sm animate-fade-in">
          
          {/* Outer panel container */}
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-panel border-[#c5a880]/40 rounded-xl p-8 sm:p-10 shadow-2xl animate-fade-in-up text-[#f7f4eb]">
            
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full border border-[#c5a880]/20 text-[#bdae9c] hover:text-[#f7f4eb] hover:bg-[#c5a880]/10 transition-all"
            >
              <X size={18} />
            </button>

            {/* Modal Header */}
            <div className="text-center mb-8 border-b border-[#c5a880]/25 pb-6">
              <span className="text-xs uppercase tracking-[0.25em] text-[#c5a880] font-semibold">
                {wine.region}
              </span>
              
              <h2 className="cursive text-4xl sm:text-5xl text-[#f7f4eb] my-3">
                {wine.name}
              </h2>
              
              <p className="text-sm uppercase tracking-widest text-[#bdae9c] font-light">
                {wine.producer}
              </p>

              <div className="flex justify-center gap-3 mt-4">
                <span className="text-xs px-3 py-1 bg-[#1e1b1a] rounded-full border border-[#c5a880]/20 text-[#c5a880]">
                  {wine.type}
                </span>
                <span className="text-xs px-3 py-1 bg-[#1e1b1a] rounded-full border border-[#c5a880]/20 text-[#c5a880]">
                  Annata: {wine.vintage}
                </span>
                {wine.dosage && (
                  <span className="text-xs px-3 py-1 bg-[#5c0612]/30 rounded-full border border-[#c5a880]/20 text-[#e6c594]">
                    Dosaggio: {wine.dosage}
                  </span>
                )}
              </div>
            </div>

            {/* Modal Body Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              
              {/* Technical details (Left column) */}
              <div className="space-y-6">
                
                {/* Uvaggio */}
                {wine.grapes && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#c5a880] mb-2 font-medium">Uvaggio</h5>
                    <p className="text-[#d5cfc1] font-light leading-relaxed">{wine.grapes}</p>
                  </div>
                )}

                {/* Longevità */}
                {wine.longevity && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#c5a880] mb-2 font-medium">Longevità consigliata</h5>
                    <p className="text-[#d5cfc1] font-light flex items-center gap-2">
                      <Award size={16} className="text-[#e6c594]" />
                      {wine.longevity}
                    </p>
                  </div>
                )}

                {/* Sentori Principali */}
                {wine.aromas && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#c5a880] mb-2 font-medium">Profumo e Sentori</h5>
                    <p className="text-[#d5cfc1] font-light leading-relaxed italic">
                      "{wine.aromas}"
                    </p>
                  </div>
                )}

                {/* Info Acquisto */}
                {wine.acquired && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#c5a880] mb-2 font-medium flex items-center gap-1.5">
                      <ShoppingBag size={14} /> Provenienza
                    </h5>
                    <p className="text-[#d5cfc1] font-light">
                      {wine.acquired}
                    </p>
                  </div>
                )}
              </div>

              {/* Pairings details (Right column) */}
              <div className="space-y-6 bg-[#181414]/40 p-6 rounded-lg border border-[#c5a880]/10">
                <h4 className="cursive text-xl text-[#c5a880] border-b border-[#c5a880]/15 pb-2 mb-4">
                  Abbinamenti Gastronomici
                </h4>

                {/* Primi piatti */}
                {wine.pairingsFirst && (
                  <div>
                    <h5 className="text-xs uppercase tracking-widest text-[#e6c594] mb-1 font-medium">Primi Piatti</h5>
                    <p className="text-[#d5cfc1] font-light leading-relaxed">{wine.pairingsFirst}</p>
                  </div>
                )}

                {/* Secondi piatti */}
                {wine.pairingsSecond && (
                  <div className={wine.pairingsFirst ? "mt-4" : ""}>
                    <h5 className="text-xs uppercase tracking-widest text-[#e6c594] mb-1 font-medium">Secondi & Formaggi</h5>
                    <p className="text-[#d5cfc1] font-light leading-relaxed">{wine.pairingsSecond}</p>
                  </div>
                )}

                {!wine.pairingsFirst && !wine.pairingsSecond && (
                  <p className="text-xs text-[#bdae9c]/50 italic">Nessun abbinamento specifico inserito.</p>
                )}
              </div>
              
            </div>

            {/* Modal Bottom Stats */}
            <div className="mt-10 pt-6 border-t border-[#c5a880]/15 flex justify-between items-center text-xs text-[#bdae9c]/60">
              <span>Scorta cantina:</span>
              <span className={`font-semibold px-3 py-1 rounded ${
                wine.quantity <= 0 
                  ? "bg-[#e05656]/10 text-[#e05656]" 
                  : wine.quantity === 1 
                    ? "bg-[#e67e22]/10 text-[#e67e22]" 
                    : "bg-[#27ae60]/10 text-[#27ae60]"
              }`}>
                {wine.quantity <= 0 
                  ? "Esaurita" 
                  : wine.quantity === 1 
                    ? "Ultima bottiglia" 
                    : `${wine.quantity} Bottiglie disponibili`}
              </span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
