"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, MapPin } from "lucide-react";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";

// GeoJSON ufficiale delle Regioni Italiane (OpenPolis)
const GEO_URL = "/italy-regions.geojson";

// Centroidi geografici precisi (lon, lat) per ogni regione
const REGION_CENTROIDS = {
  "Piemonte":               [7.9, 44.9],
  "Valle d'Aosta":          [7.35, 45.7],
  "Lombardia":              [9.85, 45.45],
  "Trentino-Alto Adige":   [11.1, 46.55],
  "Veneto":                 [11.85, 45.55],
  "Friuli-Venezia Giulia": [13.15, 46.05],
  "Liguria":                [8.9, 44.3],
  "Emilia-Romagna":         [11.05, 44.5],
  "Toscana":                [11.15, 43.35],
  "Umbria":                 [12.55, 42.95],
  "Marche":                 [13.3, 43.45],
  "Lazio":                  [12.55, 41.9],
  "Abruzzo":                [13.85, 42.2],
  "Molise":                 [14.6, 41.55],
  "Campania":               [14.85, 40.85],
  "Puglia":                 [16.3, 40.8],
  "Basilicata":             [16.1, 40.35],
  "Calabria":               [16.15, 38.9],
  "Sicilia":                [14.2, 37.55],
  "Sardegna":               [9.0, 40.1],
};

// Normalizza nomi regione GeoJSON → chiavi uniformi
function normalizeRegionName(name) {
  if (!name) return "";
  const n = name.toLowerCase().trim();
  if (n.includes("trentino") || n.includes("alto adige") || n.includes("südtirol")) return "Trentino-Alto Adige";
  if (n.includes("friuli") || n.includes("giulia")) return "Friuli-Venezia Giulia";
  if (n.includes("emilia") || n.includes("romagna")) return "Emilia-Romagna";
  if (n.includes("valle") && n.includes("aosta")) return "Valle d'Aosta";
  const MAP = {
    "piemonte": "Piemonte",
    "lombardia": "Lombardia",
    "veneto": "Veneto",
    "liguria": "Liguria",
    "toscana": "Toscana",
    "umbria": "Umbria",
    "marche": "Marche",
    "lazio": "Lazio",
    "abruzzo": "Abruzzo",
    "molise": "Molise",
    "campania": "Campania",
    "puglia": "Puglia",
    "basilicata": "Basilicata",
    "calabria": "Calabria",
    "sicilia": "Sicilia",
    "sardegna": "Sardegna",
  };
  return MAP[n] || name;
}

// Normalizza i nomi regione che arrivano dall'Excel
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

export default function ItalyMap({ wineData, onSelectRegion, onBack }) {
  const [hoveredRegion, setHoveredRegion] = useState(null);

  // Calcola stats per regione dal file Excel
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

  // Regioni attive in lista (ordinate per numero decrescente)
  const activeRegions = Object.keys(regionStats).sort(
    (a, b) => regionStats[b].count - regionStats[a].count
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">

      {/* Header */}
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
              Mappa della Cantina — Italia
            </h1>
            <p className="text-xs text-[#bdae9c] mt-1 font-light">
              Clicca su una regione illuminata per esplorare le etichette
            </p>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="glass-panel-luxury p-6 sm:p-8 rounded-2xl flex flex-col lg:flex-row items-start gap-8">

        {/* LEFT: Active Regions List */}
        <div className="w-full lg:w-72 shrink-0 space-y-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c5a880]">
              Regioni con vini
            </span>
            <p className="text-xs text-[#bdae9c] mt-1 leading-relaxed">
              Le regioni <span className="text-[#e6c594] font-semibold">illuminate</span> custodiscono etichette nella tua collezione.
            </p>
          </div>

          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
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

        {/* RIGHT: Real Geographic Map */}
        <div className="flex-1 flex justify-center items-center">
          <ComposableMap
            projection="geoMercator"
            projectionConfig={{
              center: [12.5, 42.5],
              scale: 2400,
            }}
            width={500}
            height={620}
            style={{ width: "100%", maxWidth: "520px", height: "auto" }}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const geoName = geo.properties?.reg_name || geo.properties?.name || geo.properties?.NAME_1 || "";
                  const regKey = normalizeRegionName(geoName);
                  const stats = regionStats[regKey];
                  const hasWines = Boolean(stats && stats.count > 0);
                  const isHovered = hoveredRegion === regKey;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={() => hasWines && setHoveredRegion(regKey)}
                      onMouseLeave={() => setHoveredRegion(null)}
                      onClick={() => hasWines && onSelectRegion(stats.rawName || regKey)}
                      style={{
                        default: {
                          fill: isHovered ? "#e6c594" : hasWines ? "#c5a880" : "#231c1c",
                          fillOpacity: isHovered ? 0.9 : hasWines ? 0.55 : 0.35,
                          stroke: isHovered ? "#ffffff" : hasWines ? "#e6c594" : "#3a3030",
                          strokeWidth: isHovered ? 1.5 : hasWines ? 1.0 : 0.5,
                          outline: "none",
                          cursor: hasWines ? "pointer" : "default",
                          transition: "all 0.2s ease",
                        },
                        hover: {
                          fill: hasWines ? "#e6c594" : "#231c1c",
                          fillOpacity: hasWines ? 0.9 : 0.35,
                          stroke: hasWines ? "#ffffff" : "#3a3030",
                          strokeWidth: hasWines ? 1.5 : 0.5,
                          outline: "none",
                          cursor: hasWines ? "pointer" : "default",
                        },
                        pressed: {
                          fill: "#c5a880",
                          outline: "none",
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>

            {/* Cerchio + Numero per ogni regione attiva */}
            {Object.keys(regionStats).map((regKey) => {
              const centroid = REGION_CENTROIDS[regKey];
              if (!centroid) return null;
              const stats = regionStats[regKey];
              const isHovered = hoveredRegion === regKey;

              return (
                <Marker
                  key={regKey}
                  coordinates={centroid}
                  onClick={() => onSelectRegion(stats.rawName || regKey)}
                  onMouseEnter={() => setHoveredRegion(regKey)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    r={isHovered ? 14 : 11}
                    fill={isHovered ? "#721c24" : "#1a1212"}
                    stroke={isHovered ? "#ffffff" : "#e6c594"}
                    strokeWidth={isHovered ? 2 : 1.5}
                    style={{ transition: "all 0.2s ease" }}
                  />
                  <text
                    textAnchor="middle"
                    y={4}
                    fontSize={isHovered ? 11 : 9}
                    fontWeight="bold"
                    fill={isHovered ? "#ffffff" : "#e6c594"}
                    style={{ pointerEvents: "none", transition: "all 0.2s ease" }}
                  >
                    {stats.count}
                  </text>
                </Marker>
              );
            })}
          </ComposableMap>
        </div>

      </div>
    </div>
  );
}
