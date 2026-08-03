"use client";

import { Grape, Flower, Sparkles, Globe, LogOut, Wine, Layers, MapPin } from "lucide-react";

export default function CategorySelector({ wineData, onSelectCategory, onSelectMap, onLogout }) {
  const counts = {
    rossi: wineData.rossi?.length || 0,
    bianchi: wineData.bianchi?.length || 0,
    spumanti: wineData.spumanti?.length || 0,
  };

  const totalItalyCount = [...(wineData.rossi || []), ...(wineData.bianchi || []), ...(wineData.spumanti || [])].filter(
    (w) => w.region && w.region !== "Non specificata"
  ).length;

  const categories = [
    {
      id: "rossi",
      title: "Vini Rossi",
      subtitle: "Struttura, eleganza e grandi annate",
      icon: Grape,
      count: counts.rossi,
      color: "from-[#4a0e17] to-[#28070c]",
      borderColor: "group-hover:border-[#a3323d]",
      textColor: "text-[#e698a0]",
      badgeBg: "bg-[#5c131c]",
      type: "category",
    },
    {
      id: "bianchi",
      title: "Vini Bianchi",
      subtitle: "Freschezza, mineralità e profumi intrisi",
      icon: Flower,
      count: counts.bianchi,
      color: "from-[#3a351e] to-[#1f1b0e]",
      borderColor: "group-hover:border-[#c5a880]",
      textColor: "text-[#e6c594]",
      badgeBg: "bg-[#4a4225]",
      type: "category",
    },
    {
      id: "spumanti",
      title: "Vini Spumanti",
      subtitle: "Bollicine, metodo classico e dosaggi",
      icon: Sparkles,
      count: counts.spumanti,
      color: "from-[#29332b] to-[#131b15]",
      borderColor: "group-hover:border-[#82a386]",
      textColor: "text-[#a3c9a8]",
      badgeBg: "bg-[#354538]",
      type: "category",
    },
    {
      id: "map",
      title: "Esplora per Mappa (Italia)",
      subtitle: "Navigazione geografica interattiva",
      icon: Globe,
      count: totalItalyCount,
      color: "from-[#262118] to-[#14100b]",
      borderColor: "group-hover:border-[#e6c594]",
      textColor: "text-[#e6c594]",
      badgeBg: "bg-[#4a3e28]",
      type: "map",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 animate-fade-in">
      
      {/* Top Header Bar */}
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

      {/* Hero Welcome Text */}
      <div className="text-center space-y-4 max-w-3xl mx-auto pt-4">
        <h1 className="font-serif-title text-3xl sm:text-5xl font-bold text-[#f7f4eb] tracking-tight leading-tight">
          Benvenuto nella Cantina di Alessio Gatto
        </h1>
        
        <p className="text-sm sm:text-base italic text-[#c5a880] font-serif max-w-2xl mx-auto leading-relaxed">
          «La vita è troppo breve per bere vini mediocri»
          <span className="block text-xs uppercase tracking-widest text-[#bdae9c] not-italic mt-1.5 font-sans font-medium">
            — Johann Wolfgang von Goethe
          </span>
        </p>
      </div>

      {/* Cards Selection Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
        {categories.map((cat) => {
          const IconComponent = cat.icon;
          const isMap = cat.type === "map";

          return (
            <div
              key={cat.id}
              onClick={() => (isMap ? onSelectMap() : onSelectCategory(cat.id))}
              className={`group cursor-pointer rounded-2xl p-6 bg-gradient-to-b ${cat.color} border border-[#c5a880]/20 ${cat.borderColor} shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-black/70 flex flex-col justify-between relative overflow-hidden`}
            >
              {/* Background watermark icon */}
              <IconComponent 
                size={140} 
                className="absolute -bottom-6 -right-6 text-white/5 group-hover:text-white/10 transition-colors pointer-events-none" 
              />

              <div className="space-y-4 relative z-10">
                <div className="flex justify-between items-center">
                  <div className={`p-3 rounded-xl bg-black/40 border border-white/10 ${cat.textColor}`}>
                    <IconComponent size={24} />
                  </div>
                  
                  {/* Badge Etichette */}
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${cat.badgeBg} text-[#f7f4eb] border border-white/10 shadow-sm flex items-center gap-1`}>
                    <Layers size={11} className="opacity-70" />
                    {cat.count} {cat.count === 1 ? "Etichetta" : "Etichette"}
                  </span>
                </div>

                <div className="pt-2">
                  <h3 className="font-serif-title text-xl font-bold text-[#f7f4eb] group-hover:text-white transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-[#bdae9c] font-light leading-relaxed mt-1">
                    {cat.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-6 flex items-center text-[11px] font-semibold uppercase tracking-widest text-[#c5a880] group-hover:translate-x-1 transition-transform relative z-10">
                {isMap ? "Apri Mappe →" : "Esplora etichette →"}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
