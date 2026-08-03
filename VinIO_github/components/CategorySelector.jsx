"use client";

import { LogOut, Flame, Layers, Award } from "lucide-react";

export default function CategorySelector({ wineData, onSelectCategory, onLogout }) {
  // Calcolo delle statistiche
  const getStats = () => {
    let totalLabels = 0;
    let totalBottles = 0;
    
    // Rossi
    const rossiLabels = wineData?.rossi?.length || 0;
    const rossiBottles = wineData?.rossi?.reduce((sum, wine) => sum + (wine.quantity || 0), 0) || 0;
    
    // Bianchi
    const bianchiLabels = wineData?.bianchi?.length || 0;
    const bianchiBottles = wineData?.bianchi?.reduce((sum, wine) => sum + (wine.quantity || 0), 0) || 0;
    
    // Spumanti
    const spumantiLabels = wineData?.spumanti?.length || 0;
    const spumantiBottles = wineData?.spumanti?.reduce((sum, wine) => sum + (wine.quantity || 0), 0) || 0;

    totalLabels = rossiLabels + bianchiLabels + spumantiLabels;
    totalBottles = rossiBottles + bianchiBottles + spumantiBottles;

    return {
      rossi: { labels: rossiLabels, bottles: rossiBottles },
      bianchi: { labels: bianchiLabels, bottles: bianchiBottles },
      spumanti: { labels: spumantiLabels, bottles: spumantiBottles },
      totalLabels,
      totalBottles
    };
  };

  const stats = getStats();

  return (
    <div className="min-h-screen w-full py-12 px-6 flex flex-col justify-between max-w-5xl mx-auto animate-fade-in-up">
      
      {/* Top Bar */}
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="cursive text-3xl text-[#c5a880]">VinIO</h1>
          <p className="text-[10px] uppercase tracking-widest text-[#bdae9c]/60">Cantina Privata</p>
        </div>
        
        <button
          onClick={onLogout}
          className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#bdae9c] hover:text-[#e05656] transition-colors border border-[#c5a880]/20 rounded-full px-4 py-2 bg-[#181414]/40"
        >
          <LogOut size={14} />
          Blocca Cantina
        </button>
      </div>

      {/* Main Content */}
      <div className="my-auto space-y-12">
        {/* Welcome message and stats overview */}
        <div className="text-center space-y-4">
          <h2 className="cursive text-4xl sm:text-5xl text-[#f7f4eb]">
            Benvenuto nella tua Cantina
          </h2>
          <p className="text-sm font-light text-[#bdae9c] max-w-md mx-auto">
            Seleziona una tipologia di vino per esplorare le etichette, gli abbinamenti consigliati e verificare le scorte disponibili.
          </p>

          {/* Quick stats badges */}
          <div className="flex justify-center gap-6 mt-6">
            <div className="glass-panel px-6 py-3 text-center min-w-[120px] border-b-2 border-b-[#c5a880]/20">
              <span className="block text-2xl font-semibold text-[#c5a880]">{stats.totalLabels}</span>
              <span className="text-[10px] uppercase tracking-widest text-[#bdae9c]/60">Etichette</span>
            </div>
            <div className="glass-panel px-6 py-3 text-center min-w-[120px] border-b-2 border-b-[#c5a880]/20">
              <span className="block text-2xl font-semibold text-[#f7f4eb]">{stats.totalBottles}</span>
              <span className="text-[10px] uppercase tracking-widest text-[#bdae9c]/60">Bottiglie Totali</span>
            </div>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          
          {/* Rossi Card */}
          <button
            onClick={() => onSelectCategory("rossi")}
            className="group relative text-left glass-panel p-8 rounded-xl border border-[#c5a880]/10 hover:border-[#5c0612] transition-all duration-300 overflow-hidden shadow-2xl"
          >
            {/* Background glowing indicator */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#5c0612]/5 to-transparent group-hover:from-[#5c0612]/20 transition-all duration-300 pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col justify-between h-48">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-lg bg-[#5c0612]/20 border border-[#5c0612]/40 flex items-center justify-center text-[#ff3b57] group-hover:bg-[#5c0612]/40 transition-colors">
                  <Flame size={24} />
                </div>
                <span className="text-xs uppercase tracking-widest text-[#bdae9c]/40 font-light">Corpo & Struttura</span>
              </div>
              
              <div>
                <h3 className="cursive text-3xl text-[#f7f4eb] group-hover:text-[#c5a880] transition-colors mb-1">
                  I Rossi
                </h3>
                <p className="text-xs text-[#bdae9c]/80 font-light">
                  Vini intensi, speziati e di grande carattere
                </p>
              </div>

              <div className="flex justify-between items-center text-xs border-t border-[#c5a880]/15 pt-3">
                <span className="text-[#bdae9c]/60">{stats.rossi.labels} Etichette</span>
                <span className="text-[#c5a880] font-medium">{stats.rossi.bottles} Bottiglie</span>
              </div>
            </div>
          </button>

          {/* Bianchi Card */}
          <button
            onClick={() => onSelectCategory("bianchi")}
            className="group relative text-left glass-panel p-8 rounded-xl border border-[#c5a880]/10 hover:border-[#c5a880] transition-all duration-300 overflow-hidden shadow-2xl"
          >
            {/* Background glowing indicator */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#c5a880]/5 to-transparent group-hover:from-[#c5a880]/15 transition-all duration-300 pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col justify-between h-48">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-lg bg-[#c5a880]/10 border border-[#c5a880]/30 flex items-center justify-center text-[#e6c594] group-hover:bg-[#c5a880]/30 transition-colors">
                  <Layers size={24} />
                </div>
                <span className="text-xs uppercase tracking-widest text-[#bdae9c]/40 font-light">Freschezza & Profumo</span>
              </div>
              
              <div>
                <h3 className="cursive text-3xl text-[#f7f4eb] group-hover:text-[#c5a880] transition-colors mb-1">
                  I Bianchi
                </h3>
                <p className="text-xs text-[#bdae9c]/80 font-light">
                  Vini freschi, sapidi e dai bouquet floreali
                </p>
              </div>

              <div className="flex justify-between items-center text-xs border-t border-[#c5a880]/15 pt-3">
                <span className="text-[#bdae9c]/60">{stats.bianchi.labels} Etichette</span>
                <span className="text-[#c5a880] font-medium">{stats.bianchi.bottles} Bottiglie</span>
              </div>
            </div>
          </button>

          {/* Spumanti Card */}
          <button
            onClick={() => onSelectCategory("spumanti")}
            className="group relative text-left glass-panel p-8 rounded-xl border border-[#c5a880]/10 hover:border-[#e6c594]/50 transition-all duration-300 overflow-hidden shadow-2xl"
          >
            {/* Background glowing indicator */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#e6c594]/5 to-transparent group-hover:from-[#e6c594]/15 transition-all duration-300 pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col justify-between h-48">
              <div className="flex justify-between items-start">
                <div className="w-12 h-12 rounded-lg bg-[#e6c594]/10 border border-[#e6c594]/30 flex items-center justify-center text-[#f7f4eb] group-hover:bg-[#e6c594]/20 transition-colors">
                  <Award size={24} />
                </div>
                <span className="text-xs uppercase tracking-widest text-[#bdae9c]/40 font-light">Perlage & Festa</span>
              </div>
              
              <div>
                <h3 className="cursive text-3xl text-[#f7f4eb] group-hover:text-[#c5a880] transition-colors mb-1">
                  Gli Spumanti
                </h3>
                <p className="text-xs text-[#bdae9c]/80 font-light">
                  Bollicine eleganti, ideali per brindisi importanti
                </p>
              </div>

              <div className="flex justify-between items-center text-xs border-t border-[#c5a880]/15 pt-3">
                <span className="text-[#bdae9c]/60">{stats.spumanti.labels} Etichette</span>
                <span className="text-[#c5a880] font-medium">{stats.spumanti.bottles} Bottiglie</span>
              </div>
            </div>
          </button>

        </div>
      </div>

      {/* Footer Info */}
      <div className="text-center text-[10px] text-[#bdae9c]/30 font-light pt-12">
        VinIO v1.0 • Creato per Alessio Gatto • Dati protetti e sincronizzati
      </div>

    </div>
  );
}
