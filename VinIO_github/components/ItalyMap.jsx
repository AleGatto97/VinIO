"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, MapPin } from "lucide-react";
import { ITALY_REGIONS } from "./italy-regions-data.js";

// Normalizza nomi regione dal GeoJSON
function normalizeGeoName(name) {
  if (!name) return "";
  const n = name.toLowerCase();
  if (n.includes("trentino") || n.includes("alto adige") || n.includes("südtirol")) return "Trentino-Alto Adige";
  if (n.includes("friuli") || n.includes("giulia")) return "Friuli-Venezia Giulia";
  if (n.includes("emilia") || n.includes("romagna")) return "Emilia-Romagna";
  if (n.includes("valle") || n.includes("aosta") || n.includes("vallée")) return "Valle d'Aosta";
  const MAP = {
    "piemonte":"Piemonte","lombardia":"Lombardia","veneto":"Veneto",
    "liguria":"Liguria","toscana":"Toscana","umbria":"Umbria",
    "marche":"Marche","lazio":"Lazio","abruzzo":"Abruzzo",
    "molise":"Molise","campania":"Campania","puglia":"Puglia",
    "basilicata":"Basilicata","calabria":"Calabria","sicilia":"Sicilia","sardegna":"Sardegna"
  };
  for (const [k,v] of Object.entries(MAP)) { if (n.includes(k)) return v; }
  return name;
}

// Normalizza regione dal file Excel dell'utente
function matchRegionFromWine(region) {
  if (!region) return null;
  const lower = region.toLowerCase().trim();
  if (lower.includes("toscana")) return "Toscana";
  if (lower.includes("piemonte")) return "Piemonte";
  if (lower.includes("veneto")) return "Veneto";
  if (lower.includes("puglia")) return "Puglia";
  if (lower.includes("abruzzo")) return "Abruzzo";
  if (lower.includes("alto adige") || lower.includes("trentino")) return "Trentino-Alto Adige";
  if (lower.includes("lombardia")) return "Lombardia";
  if (lower.includes("friuli")) return "Friuli-Venezia Giulia";
  if (lower.includes("sicilia")) return "Sicilia";
  if (lower.includes("sardegna")) return "Sardegna";
  if (lower.includes("campania")) return "Campania";
  if (lower.includes("emilia") || lower.includes("romagna")) return "Emilia-Romagna";
  if (lower.includes("lazio")) return "Lazio";
  if (lower.includes("umbria")) return "Umbria";
  if (lower.includes("marche")) return "Marche";
  if (lower.includes("liguria")) return "Liguria";
  if (lower.includes("calabria")) return "Calabria";
  if (lower.includes("basilicata")) return "Basilicata";
  if (lower.includes("molise")) return "Molise";
  if (lower.includes("aosta")) return "Valle d'Aosta";
  return null;
}

export default function ItalyMap({ wineData, cellarName, onSelectRegion, onBack }) {
  const [hoveredRegion, setHoveredRegion] = useState(null);

  const regionStats = useMemo(() => {
    const stats = {};
    const allWines = [
      ...(wineData.rossi || []),
      ...(wineData.bianchi || []),
      ...(wineData.spumanti || []),
    ];
    allWines.forEach((w) => {
      const key = matchRegionFromWine(w.region);
      if (!key) return;
      if (!stats[key]) stats[key] = { count: 0, rawName: w.region };
      stats[key].count += 1;
    });
    return stats;
  }, [wineData]);

  const activeRegions = Object.keys(regionStats).sort(
    (a, b) => regionStats[b].count - regionStats[a].count
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">

      {/* Header */}
      <div className="flex items-center gap-4 pb-6 border-b border-[#c5a880]/20">
        <button
          onClick={onBack}
          className="p-2.5 rounded-full border border-[#c5a880]/30 bg-[#1e1919] hover:bg-[#c5a880]/20 text-[#c5a880] hover:text-[#f7f4eb] transition-all group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        </button>
        <div>
          <h1 className="font-serif-title text-3xl sm:text-4xl text-[#f7f4eb] tracking-wide">
            Mappa della Cantina di {cellarName}
          </h1>
          <p className="text-xs text-[#bdae9c] mt-1 font-light">
            Clicca su una regione illuminata per esplorare le etichette
          </p>
        </div>
      </div>

      {/* Main Layout */}
      <div className="glass-panel-luxury p-6 sm:p-8 rounded-2xl flex flex-col lg:flex-row items-start gap-8">

        {/* LEFT: Active Regions List */}
        <div className="w-full lg:w-64 shrink-0 space-y-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c5a880]">
              Regioni con vini
            </span>
            <p className="text-xs text-[#bdae9c] mt-1 leading-relaxed">
              Le regioni <span className="text-[#e6c594] font-semibold">illuminate</span> custodiscono le etichette in collezione.
            </p>
          </div>

          <div className="space-y-2 max-h-[560px] overflow-y-auto pr-2.5 pb-2">
            {activeRegions.map((regKey) => {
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
                      ? "bg-[#382a2a] border-[#e6c594] shadow-lg"
                      : "bg-[#231c1c] border-[#c5a880]/20 hover:bg-[#2d2323]"
                  }`}
                >
                  <span className="text-xs font-medium text-[#f7f4eb] flex items-center gap-2">
                    <MapPin size={12} className="text-[#c5a880] shrink-0" />
                    {regKey}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#c5a880]/20 text-[#e6c594] border border-[#c5a880]/30 ml-2 shrink-0">
                    {info.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Real SVG Map (zero external libraries) */}
        <div className="flex-1 flex justify-center items-center">
          <svg
            viewBox="0 0 500 620"
            className="w-full max-w-[480px] h-auto drop-shadow-[0_12px_32px_rgba(0,0,0,0.9)]"
          >
            {ITALY_REGIONS.map((reg) => {
              const normalizedName = normalizeGeoName(reg.name);
              const stats = regionStats[normalizedName];
              const hasWines = Boolean(stats && stats.count > 0);
              const isHovered = hoveredRegion === normalizedName;

              return (
                <g
                  key={reg.name}
                  onMouseEnter={() => hasWines && setHoveredRegion(normalizedName)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => hasWines && onSelectRegion(stats.rawName || normalizedName)}
                  style={{ cursor: hasWines ? "pointer" : "default" }}
                >
                  <path
                    d={reg.d}
                    fill={isHovered ? "#e6c594" : hasWines ? "#c5a880" : "#221c1c"}
                    fillOpacity={isHovered ? 0.9 : hasWines ? 0.5 : 0.3}
                    stroke={isHovered ? "#ffffff" : hasWines ? "#e6c594" : "#3a2e2e"}
                    strokeWidth={isHovered ? 1.5 : hasWines ? 1.0 : 0.5}
                    strokeLinejoin="round"
                    style={{ transition: "all 0.2s ease" }}
                  />

                  {/* Badge numero etichette — centroide fisso */}
                  {hasWines && (
                    <g>
                      <circle
                        cx={reg.cx}
                        cy={reg.cy}
                        r={isHovered ? 13 : 10}
                        fill={isHovered ? "#721c24" : "#110e0e"}
                        stroke={isHovered ? "#ffffff" : "#e6c594"}
                        strokeWidth={isHovered ? 2 : 1.5}
                        style={{ transition: "all 0.2s ease" }}
                      />
                      <text
                        x={reg.cx}
                        y={reg.cy + 3.5}
                        textAnchor="middle"
                        fontSize={isHovered ? 11 : 9}
                        fontWeight="bold"
                        fill={isHovered ? "#ffffff" : "#e6c594"}
                        style={{ pointerEvents: "none", transition: "all 0.2s ease" }}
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
