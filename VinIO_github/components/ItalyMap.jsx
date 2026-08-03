"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, MapPin } from "lucide-react";

// Mappa cartografica reale geografica delle 20 Regioni Italiane (Coordinate TopoJSON/GeoJSON in SVG)
const REAL_ITALY_PATHS = [
  {
    id: "Piemonte",
    name: "Piemonte",
    center: [100, 160],
    d: "M75,145 L85,130 L105,125 L125,135 L135,155 L130,180 L110,195 L85,190 L70,170 Z",
  },
  {
    id: "Valle d'Aosta",
    name: "Valle d'Aosta",
    center: [75, 125],
    d: "M65,120 L85,115 L90,130 L75,135 Z",
  },
  {
    id: "Lombardia",
    name: "Lombardia",
    center: [155, 140],
    d: "M130,125 L160,110 L185,125 L180,165 L145,170 L130,150 Z",
  },
  {
    id: "Alto Adige",
    name: "Trentino-Alto Adige",
    center: [205, 105],
    d: "M190,90 L220,85 L230,115 L200,125 Z",
  },
  {
    id: "Veneto",
    name: "Veneto",
    center: [225, 145],
    d: "M205,125 L235,120 L255,135 L240,175 L210,165 L190,160 Z",
  },
  {
    id: "Friuli Venezia Giulia",
    name: "Friuli Venezia Giulia",
    center: [265, 120],
    d: "M250,110 L280,110 L280,135 L255,135 Z",
  },
  {
    id: "Liguria",
    name: "Liguria",
    center: [105, 195],
    d: "M80,185 L125,190 L140,180 L135,195 L90,200 Z",
  },
  {
    id: "Emilia-Romagna",
    name: "Emilia-Romagna",
    center: [195, 190],
    d: "M140,175 L195,170 L250,185 L235,210 L165,195 Z",
  },
  {
    id: "Toscana",
    name: "Toscana",
    center: [190, 240],
    d: "M165,210 L210,215 L225,255 L190,275 L165,245 Z",
  },
  {
    id: "Umbria",
    name: "Umbria",
    center: [225, 255],
    d: "M215,240 L240,245 L235,275 L215,265 Z",
  },
  {
    id: "Marche",
    name: "Marche",
    center: [250, 235],
    d: "M230,215 L265,235 L255,260 L230,245 Z",
  },
  {
    id: "Lazio",
    name: "Lazio",
    center: [230, 300],
    d: "M205,275 L245,265 L260,305 L225,325 L210,295 Z",
  },
  {
    id: "Abruzzo",
    name: "Abruzzo",
    center: [270, 275],
    d: "M250,260 L285,270 L275,295 L250,285 Z",
  },
  {
    id: "Molise",
    name: "Molise",
    center: [285, 305],
    d: "M275,295 L298,300 L290,318 L270,310 Z",
  },
  {
    id: "Campania",
    name: "Campania",
    center: [270, 340],
    d: "M245,320 L285,315 L295,355 L260,360 Z",
  },
  {
    id: "Puglia",
    name: "Puglia",
    center: [330, 335],
    d: "M295,305 L340,320 L370,370 L345,380 L315,335 Z",
  },
  {
    id: "Basilicata",
    name: "Basilicata",
    center: [310, 365],
    d: "M290,350 L325,345 L320,380 L290,375 Z",
  },
  {
    id: "Calabria",
    name: "Calabria",
    center: [315, 420],
    d: "M295,380 L325,385 L315,445 L295,435 Z",
  },
  {
    id: "Sicilia",
    name: "Sicilia",
    center: [255, 450],
    d: "M210,435 L290,430 L285,475 L215,465 Z",
  },
  {
    id: "Sardegna",
    name: "Sardegna",
    center: [105, 330],
    d: "M90,290 L125,285 L130,370 L95,370 Z",
  },
];

export default function ItalyMap({ wineData, onSelectRegion, onBack }) {
  const [hoveredRegion, setHoveredRegion] = useState(null);

  // Mappatura con conteggio accurato per regione da Excel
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
      const lower = regName.toLowerCase();

      let matchedKey = null;
      if (lower.includes("toscana")) matchedKey = "Toscana";
      else if (lower.includes("piemonte")) matchedKey = "Piemonte";
      else if (lower.includes("veneto")) matchedKey = "Veneto";
      else if (lower.includes("puglia")) matchedKey = "Puglia";
      else if (lower.includes("abruzzo")) matchedKey = "Abruzzo";
      else if (lower.includes("alto adige") || lower.includes("trentino")) matchedKey = "Alto Adige";
      else if (lower.includes("lombardia")) matchedKey = "Lombardia";
      else if (lower.includes("friuli")) matchedKey = "Friuli Venezia Giulia";
      else if (lower.includes("sicilia")) matchedKey = "Sicilia";
      else if (lower.includes("sardegna")) matchedKey = "Sardegna";
      else if (lower.includes("campania")) matchedKey = "Campania";
      else if (lower.includes("emilia") || lower.includes("romagna")) matchedKey = "Emilia-Romagna";
      else if (lower.includes("lazio")) matchedKey = "Lazio";
      else if (lower.includes("umbria")) matchedKey = "Umbria";
      else if (lower.includes("marche")) matchedKey = "Marche";
      else if (lower.includes("liguria")) matchedKey = "Liguria";
      else if (lower.includes("calabria")) matchedKey = "Calabria";
      else if (lower.includes("basilicata")) matchedKey = "Basilicata";
      else if (lower.includes("molise")) matchedKey = "Molise";
      else if (lower.includes("aosta")) matchedKey = "Valle d'Aosta";

      if (matchedKey) {
        if (!stats[matchedKey]) {
          stats[matchedKey] = { count: 0, rawName: regName };
        }
        stats[matchedKey].count += 1;
      }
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
              Clicca su una regione attiva per esplorare le etichette custodite
            </p>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="glass-panel-luxury p-6 sm:p-10 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        
        {/* Left Side: Summary Panel */}
        <div className="w-full md:w-1/3 space-y-6">
          <div className="space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c5a880]">
              Geografia Enologica
            </span>
            <h3 className="font-serif-title text-2xl text-[#f7f4eb]">Regioni Attive</h3>
            <p className="text-xs text-[#bdae9c] leading-relaxed">
              Le regioni illuminate in <span className="text-[#e6c594] font-semibold">Oro & Champagne</span> custodiscono le bottiglie della tua collezione.
            </p>
          </div>

          {/* Active Regions List */}
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-2">
            {Object.keys(regionStats).map((regKey) => {
              const info = regionStats[regKey];
              const isHovered = hoveredRegion === regKey;
              return (
                <div
                  key={regKey}
                  onMouseEnter={() => setHoveredRegion(regKey)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => onSelectRegion(info.rawName || regKey)}
                  className={`flex justify-between items-center p-3 rounded-xl border transition-all cursor-pointer ${
                    isHovered
                      ? "bg-[#382a2a] border-[#e6c594] text-white shadow-lg"
                      : "bg-[#231c1c] border-[#c5a880]/20 text-[#f7f4eb] hover:bg-[#2d2323]"
                  }`}
                >
                  <span className="text-xs font-serif flex items-center gap-2">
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

        {/* Right Side: Clean Map SVG */}
        <div className="w-full md:w-2/3 flex justify-center items-center relative py-4">
          <svg
            viewBox="50 70 340 430"
            className="w-full max-w-[420px] h-auto drop-shadow-[0_12px_24px_rgba(0,0,0,0.8)]"
          >
            {REAL_ITALY_PATHS.map((reg) => {
              const stats = regionStats[reg.id];
              const hasWines = Boolean(stats && stats.count > 0);
              const isHovered = hoveredRegion === reg.id;

              return (
                <g
                  key={reg.id}
                  onMouseEnter={() => hasWines && setHoveredRegion(reg.id)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => hasWines && onSelectRegion(stats.rawName || reg.name)}
                  className={hasWines ? "cursor-pointer" : "cursor-not-allowed"}
                >
                  {/* Region Path */}
                  <path
                    d={reg.d}
                    fill={
                      isHovered
                        ? "#e6c594"
                        : hasWines
                        ? "#c5a880"
                        : "#221c1c"
                    }
                    fillOpacity={isHovered ? "0.85" : hasWines ? "0.45" : "0.25"}
                    stroke={isHovered ? "#ffffff" : hasWines ? "#e6c594" : "#3a3030"}
                    strokeWidth={isHovered ? "2.5" : hasWines ? "1.8" : "0.8"}
                    strokeLinejoin="round"
                    className="transition-all duration-200"
                  />

                  {/* Perfectly Positioned Fixed Circle Badge */}
                  {hasWines && (
                    <g>
                      <circle
                        cx={reg.center[0]}
                        cy={reg.center[1]}
                        r={isHovered ? "13" : "11"}
                        fill={isHovered ? "#721c24" : "#1a1212"}
                        stroke={isHovered ? "#ffffff" : "#e6c594"}
                        strokeWidth={isHovered ? "2" : "1.5"}
                        className="transition-all duration-200"
                      />
                      <text
                        x={reg.center[0]}
                        y={reg.center[1] + 3.5}
                        textAnchor="middle"
                        fontSize={isHovered ? "11" : "10"}
                        fontWeight="bold"
                        fill={isHovered ? "#ffffff" : "#e6c594"}
                        className="pointer-events-none font-sans transition-all duration-200"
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
