"use client";

import { useMemo } from "react";
import { ArrowLeft, MapPin, Layers } from "lucide-react";

// Tracciati SVG ottimizzati e precisi per le 20 regioni italiane
const REGION_PATHS = {
  "Valle d'Aosta": {
    path: "M104,118 L124,110 L138,118 L131,135 L108,137 Z",
    center: [120, 122],
  },
  "Piemonte": {
    path: "M102,120 L132,135 L144,124 L165,134 L171,156 L154,188 L125,188 L104,171 L88,142 Z",
    center: [130, 155],
  },
  "Lombardia": {
    path: "M168,131 L195,112 L223,124 L225,158 L198,172 L166,155 Z",
    center: [195, 142],
  },
  "Trentino-Alto Adige": {
    path: "M221,90 L248,82 L267,105 L247,126 L222,118 Z",
    center: [242, 104],
  },
  "Alto Adige": {
    path: "M221,90 L248,82 L267,105 L247,126 L222,118 Z",
    center: [242, 104],
  },
  "Veneto": {
    path: "M226,120 L250,126 L278,115 L288,145 L260,172 L230,160 Z",
    center: [256, 142],
  },
  "Friuli Venezia Giulia": {
    path: "M282,115 L310,110 L315,132 L290,142 Z",
    center: [298, 125],
  },
  "Liguria": {
    path: "M106,172 L150,188 L170,182 L165,192 L120,186 Z",
    center: [142, 185],
  },
  "Emilia-Romagna": {
    path: "M168,174 L232,163 L285,178 L262,204 L200,195 Z",
    center: [225, 182],
  },
  "Toscana": {
    path: "M198,198 L240,205 L252,242 L215,268 L188,235 Z",
    center: [218, 234],
  },
  "Umbria": {
    path: "M242,208 L268,222 L262,252 L240,245 Z",
    center: [253, 232],
  },
  "Marche": {
    path: "M260,202 L292,228 L278,255 L256,230 Z",
    center: [273, 228],
  },
  "Lazio": {
    path: "M218,266 L254,248 L282,282 L250,312 L224,285 Z",
    center: [248, 280],
  },
  "Abruzzo": {
    path: "M280,256 L312,270 L298,300 L275,282 Z",
    center: [291, 276],
  },
  "Molise": {
    path: "M298,300 L320,305 L312,322 L292,312 Z",
    center: [306, 310],
  },
  "Campania": {
    path: "M252,314 L295,315 L315,350 L276,358 Z",
    center: [282, 335],
  },
  "Puglia": {
    path: "M322,305 L368,328 L405,372 L372,392 L332,342 Z",
    center: [356, 342],
  },
  "Basilicata": {
    path: "M312,348 L348,345 L340,378 L310,368 Z",
    center: [328, 360],
  },
  "Calabria": {
    path: "M322,380 L350,385 L338,445 L312,435 Z",
    center: [330, 410],
  },
  "Sicilia": {
    path: "M232,435 L310,432 L300,480 L220,465 Z",
    center: [265, 452],
  },
  "Sardegna": {
    path: "M110,285 L145,280 L152,365 L112,370 Z",
    center: [130, 325],
  },
};

export default function ItalyMap({ wineData, onSelectRegion, onBack }) {
  // Mappatura delle regioni con conteggio vini
  const regionStats = useMemo(() => {
    const stats = {};

    const allWines = [
      ...(wineData.rossi || []),
      ...(wineData.bianchi || []),
      ...(wineData.spumanti || []),
    ];

    allWines.forEach((w) => {
      if (!w.region || w.region === "Non specificata") return;
      const regName = w.region.trim();

      // Normalizzazione dei nomi regioni per far coincidere Excel con la Mappa
      let key = regName;
      if (regName.toLowerCase().includes("toscana")) key = "Toscana";
      else if (regName.toLowerCase().includes("piemonte")) key = "Piemonte";
      else if (regName.toLowerCase().includes("veneto")) key = "Veneto";
      else if (regName.toLowerCase().includes("puglia")) key = "Puglia";
      else if (regName.toLowerCase().includes("abruzzo")) key = "Abruzzo";
      else if (regName.toLowerCase().includes("alto adige") || regName.toLowerCase().includes("trentino")) key = "Alto Adige";
      else if (regName.toLowerCase().includes("lombardia")) key = "Lombardia";
      else if (regName.toLowerCase().includes("friuli")) key = "Friuli Venezia Giulia";
      else if (regName.toLowerCase().includes("sicilia")) key = "Sicilia";
      else if (regName.toLowerCase().includes("sardegna")) key = "Sardegna";
      else if (regName.toLowerCase().includes("campania")) key = "Campania";
      else if (regName.toLowerCase().includes("emilia") || regName.toLowerCase().includes("romagna")) key = "Emilia-Romagna";
      else if (regName.toLowerCase().includes("lazio")) key = "Lazio";
      else if (regName.toLowerCase().includes("umbria")) key = "Umbria";
      else if (regName.toLowerCase().includes("marche")) key = "Marche";
      else if (regName.toLowerCase().includes("liguria")) key = "Liguria";
      else if (regName.toLowerCase().includes("calabria")) key = "Calabria";
      else if (regName.toLowerCase().includes("basilicata")) key = "Basilicata";
      else if (regName.toLowerCase().includes("molise")) key = "Molise";
      else if (regName.toLowerCase().includes("aosta")) key = "Valle d'Aosta";

      if (!stats[key]) {
        stats[key] = { count: 0, rawName: regName };
      }
      stats[key].count += 1;
    });

    return stats;
  }, [wineData]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      
      {/* Header Bar */}
      <div className="flex justify-between items-center pb-6 border-b border-[#c5a880]/20">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2.5 rounded-full border border-[#c5a880]/30 bg-[#1e1919] hover:bg-[#c5a880]/20 text-[#c5a880] hover:text-[#f7f4eb] transition-all group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          
          <div>
            <h1 className="font-serif-title text-3xl sm:text-4xl text-[#f7f4eb] tracking-wide">
              Mappa della Cantina (Italia)
            </h1>
            <p className="text-xs text-[#bdae9c] mt-1 font-light">
              Seleziona una regione evidenziata per esplorare le etichette custodite
            </p>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="glass-panel-luxury p-6 sm:p-10 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        
        {/* Left Side Info Summary */}
        <div className="w-full md:w-1/3 space-y-6">
          <div className="space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c5a880]">
              Geografia Enologica
            </span>
            <h3 className="font-serif-title text-2xl text-[#f7f4eb]">Regioni Attive</h3>
            <p className="text-xs text-[#bdae9c] leading-relaxed">
              Le regioni colorate in <span className="text-[#e6c594] font-semibold">Oro & Champagne</span> indicano la presenza di bottiglie nella tua collezione.
            </p>
          </div>

          {/* Active Regions List */}
          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-2">
            {Object.keys(regionStats).map((regKey) => {
              const info = regionStats[regKey];
              return (
                <div
                  key={regKey}
                  onClick={() => onSelectRegion(info.rawName || regKey)}
                  className="flex justify-between items-center p-3 rounded-xl bg-[#231c1c] hover:bg-[#382a2a] border border-[#c5a880]/20 cursor-pointer transition-all group"
                >
                  <span className="text-xs font-serif text-[#f7f4eb] group-hover:text-[#e6c594] transition-colors flex items-center gap-2">
                    <MapPin size={13} className="text-[#c5a880]" />
                    {regKey}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#c5a880]/20 text-[#e6c594] border border-[#c5a880]/30">
                    {info.count} {info.count === 1 ? "Etichetta" : "Etichette"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side Interactive SVG Map */}
        <div className="w-full md:w-2/3 flex justify-center items-center relative py-4">
          <svg
            viewBox="80 70 340 430"
            className="w-full max-w-[420px] h-auto drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]"
          >
            {Object.keys(REGION_PATHS).map((regKey) => {
              const regData = REGION_PATHS[regKey];
              const stats = regionStats[regKey];
              const hasWines = Boolean(stats && stats.count > 0);

              return (
                <g
                  key={regKey}
                  onClick={() => hasWines && onSelectRegion(stats.rawName || regKey)}
                  className={hasWines ? "cursor-pointer group" : "cursor-not-allowed opacity-30"}
                >
                  {/* Region Polygon Path */}
                  <path
                    d={regData.path}
                    fill={hasWines ? "#c5a880" : "#2a2222"}
                    fillOpacity={hasWines ? "0.35" : "0.4"}
                    stroke={hasWines ? "#e6c594" : "#4a3b3b"}
                    strokeWidth={hasWines ? "1.8" : "0.8"}
                    className={
                      hasWines
                        ? "transition-all duration-300 group-hover:fill-[#e6c594] group-hover:fill-opacity-70 group-hover:stroke-white group-hover:drop-shadow-[0_0_12px_rgba(230,197,148,0.8)]"
                        : ""
                    }
                  />

                  {/* Badge Number over region center */}
                  {hasWines && (
                    <g transform={`translate(${regData.center[0]}, ${regData.center[1]})`}>
                      <circle
                        r="11"
                        fill="#1a1212"
                        stroke="#e6c594"
                        strokeWidth="1.5"
                        className="group-hover:scale-125 transition-transform origin-center shadow-lg"
                      />
                      <text
                        textAnchor="middle"
                        dy="3.5"
                        fontSize="10"
                        fontWeight="bold"
                        fill="#e6c594"
                        className="pointer-events-none group-hover:fill-white font-sans"
                      >
                        {stats.count}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

      </div>

    </div>
  );
}
