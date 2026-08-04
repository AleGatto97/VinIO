"use client";

import { useState, useMemo } from "react";
import WineCard from "./WineCard";
import { Search, Utensils, RefreshCw, ArrowLeft, SlidersHorizontal, Layers } from "lucide-react";

// Elenco orientativo di Paesi / Regioni Estere per separarle in coda alla tendina delle regioni
const FOREIGN_REGIONS = [
  "francia", "spagna", "germania", "portogallo", "austria", "stati uniti", "usa", "cile", "argentina", "australia", "nuova zelanda", "sud africa", "champagne", "bordeaux", "borgogna", "elassio", "mosella", "rhône", "rioja"
];

function normalizeText(text) {
  if (!text) return "";
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function WineList({ wines, categoryTitle, onBack, onRefresh, isRefreshing }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [pairingSearch, setPairingSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [courseFilter, setCourseFilter] = useState("all");

  // Estrai tutte le regioni uniche e ordinale: Italiane A-Z, poi Estere A-Z
  const sortedRegions = useMemo(() => {
    const set = new Set();
    wines.forEach((w) => {
      if (w.region && w.region !== "Non specificata") {
        set.add(w.region.trim());
      }
    });
    const all = Array.from(set);

    const italian = [];
    const foreign = [];

    all.forEach((reg) => {
      const lower = reg.toLowerCase();
      const isForeign = FOREIGN_REGIONS.some((f) => lower.includes(f));
      if (isForeign) {
        foreign.push(reg);
      } else {
        italian.push(reg);
      }
    });

    italian.sort((a, b) => a.localeCompare(b, "it"));
    foreign.sort((a, b) => a.localeCompare(b, "it"));

    return { italian, foreign };
  }, [wines]);

  // Filtraggio e ordinamento dinamico potente
  const filteredWines = useMemo(() => {
    const normalizedTerm = normalizeText(searchTerm);
    const normalizedPairing = normalizeText(pairingSearch);

    return wines
      .filter((wine) => {
        // 1. Filtro Cerca Vino / Cantina / Uvaggio / Tipologia / Regione
        let matchesSearch = true;
        if (normalizedTerm) {
          const nameNorm = normalizeText(wine.name);
          const prodNorm = normalizeText(wine.producer);
          const grapesNorm = normalizeText(wine.grapes);
          const typeNorm = normalizeText(wine.type);
          const regionNorm = normalizeText(wine.region);

          matchesSearch =
            nameNorm.includes(normalizedTerm) ||
            prodNorm.includes(normalizedTerm) ||
            grapesNorm.includes(normalizedTerm) ||
            typeNorm.includes(normalizedTerm) ||
            regionNorm.includes(normalizedTerm);
        }

        // 2. Filtro Abbinamento Cibo (ricerca parziale su primi, secondi, sentori)
        let matchesPairing = true;
        if (normalizedPairing) {
          const firstNorm = normalizeText(wine.pairingsFirst);
          const secondNorm = normalizeText(wine.pairingsSecond);
          const aromasNorm = normalizeText(wine.aromas);

          matchesPairing =
            firstNorm.includes(normalizedPairing) ||
            secondNorm.includes(normalizedPairing) ||
            aromasNorm.includes(normalizedPairing);
        }

        // 3. Filtro Regione
        const matchesRegion = selectedRegion === "all" || wine.region === selectedRegion;

        // 4. Filtro Portata (Primi / Secondi)
        let matchesCourse = true;
        if (courseFilter === "primi") {
          matchesCourse = Boolean(wine.pairingsFirst && wine.pairingsFirst.trim() !== "");
        } else if (courseFilter === "secondi") {
          matchesCourse = Boolean(wine.pairingsSecond && wine.pairingsSecond.trim() !== "");
        }

        return matchesSearch && matchesPairing && matchesRegion && matchesCourse;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name, "it");
        if (sortBy === "producer") return a.producer.localeCompare(b.producer, "it");
        if (sortBy === "vintage") return (parseInt(b.vintage) || 0) - (parseInt(a.vintage) || 0);
        if (sortBy === "quantity") return b.quantity - a.quantity;
        return 0;
      });
  }, [wines, searchTerm, pairingSearch, selectedRegion, sortBy, courseFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      
      {/* Navigation & Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-[#c5a880]/20">
        
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2.5 rounded-full border border-[#c5a880]/30 bg-[#1e1919] hover:bg-[#c5a880]/20 text-[#c5a880] hover:text-[#f7f4eb] transition-all group"
            title="Torna alla cantina"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          
          <div>
            <h1 className="font-serif-title text-3xl sm:text-4xl text-[#f7f4eb] tracking-wide capitalize">
              {categoryTitle}
            </h1>
            <p className="text-xs text-[#bdae9c] mt-1 font-light">
              Visualizzazione di <span className="text-[#e6c594] font-medium">{filteredWines.length}</span> di {wines.length} etichette
            </p>
          </div>
        </div>

        {/* Sync Button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs uppercase tracking-widest font-semibold bg-[#261d1d] hover:bg-[#382a2a] text-[#e6c594] border border-[#c5a880]/35 shadow-lg hover:border-[#c5a880]/60 transition-all disabled:opacity-50"
        >
          <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
          {isRefreshing ? "Sincronizzazione..." : "Sincronizza Database"}
        </button>
      </div>

      {/* Luxury Filter Control Panel */}
      <div className="glass-panel-luxury p-6 rounded-2xl space-y-5">
        
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-[#c5a880] pb-2 border-b border-[#c5a880]/15">
          <SlidersHorizontal size={15} /> Filtri e Ricerca Cantina
        </div>

        {/* Input Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Cerca Vino / Cantina / Denominazione */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-[#bdae9c]">Vino, Cantina o Denominazione</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c5a880]/60" size={15} />
              <input
                type="text"
                placeholder="Es. Barolo, Chianti, Antinori..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg glass-input placeholder-[#bdae9c]/40"
              />
            </div>
          </div>

          {/* Abbinamento Cibo (Search Parziale) */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-[#bdae9c]">Abbinamento Cibo</label>
            <div className="relative">
              <Utensils className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c5a880]/60" size={15} />
              <input
                type="text"
                placeholder="Es. cinghiale, formaggi, pesce..."
                value={pairingSearch}
                onChange={(e) => setPairingSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg glass-input placeholder-[#bdae9c]/40"
              />
            </div>
          </div>

          {/* Regione (Italiane prima, Esteri dopo) */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-[#bdae9c]">Regione / Provenienza</label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg glass-input appearance-none bg-[#231c1c] text-[#f7f4eb]"
            >
              <option value="all">Tutte le regioni</option>
              
              {sortedRegions.italian.length > 0 && (
                <optgroup label="Regioni Italiane">
                  {sortedRegions.italian.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </optgroup>
              )}

              {sortedRegions.foreign.length > 0 && (
                <optgroup label="Stati & Regioni Estere">
                  {sortedRegions.foreign.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {/* Ordina Per */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-[#bdae9c]">Ordina Per</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg glass-input appearance-none bg-[#231c1c] text-[#f7f4eb]"
            >
              <option value="name">Nome (A - Z)</option>
              <option value="producer">Cantina / Produttore</option>
              <option value="vintage">Annata (Più recente)</option>
              <option value="quantity">Quantità Scorta</option>
            </select>
          </div>

        </div>

        {/* Quick Filter Buttons by Meal */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#c5a880]/15">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#bdae9c] mr-2">Portata:</span>
          
          <button
            onClick={() => setCourseFilter("all")}
            className={`px-3 py-1 rounded-full text-xs transition-all border ${
              courseFilter === "all"
                ? "bg-[#c5a880] text-[#120f0f] border-[#c5a880] font-semibold"
                : "bg-[#231c1c] text-[#bdae9c] border-[#c5a880]/20 hover:border-[#c5a880]/50"
            }`}
          >
            Tutte le etichette
          </button>
          
          <button
            onClick={() => setCourseFilter("primi")}
            className={`px-3 py-1 rounded-full text-xs transition-all border ${
              courseFilter === "primi"
                ? "bg-[#c5a880] text-[#120f0f] border-[#c5a880] font-semibold"
                : "bg-[#231c1c] text-[#bdae9c] border-[#c5a880]/20 hover:border-[#c5a880]/50"
            }`}
          >
            Primi Piatti
          </button>
          
          <button
            onClick={() => setCourseFilter("secondi")}
            className={`px-3 py-1 rounded-full text-xs transition-all border ${
              courseFilter === "secondi"
                ? "bg-[#c5a880] text-[#120f0f] border-[#c5a880] font-semibold"
                : "bg-[#231c1c] text-[#bdae9c] border-[#c5a880]/20 hover:border-[#c5a880]/50"
            }`}
          >
            Secondi & Formaggi
          </button>
        </div>

      </div>

      {/* Grid of Wine Cards */}
      {filteredWines.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {filteredWines.map((wine, idx) => (
            <WineCard key={`${wine.name}-${idx}`} wine={wine} />
          ))}
        </div>
      ) : (
        <div className="glass-panel-luxury p-12 text-center rounded-2xl my-8">
          <Layers size={40} className="mx-auto text-[#c5a880]/40 mb-3" />
          <h3 className="font-serif-title text-xl text-[#f7f4eb]">Nessun vino trovato</h3>
          <p className="text-xs text-[#bdae9c] mt-1">Prova a cercare termini diversi o ad azzerare i filtri.</p>
          <button
            onClick={() => {
              setSearchTerm("");
              setPairingSearch("");
              setSelectedRegion("all");
              setCourseFilter("all");
            }}
            className="mt-4 px-4 py-2 bg-[#c5a880]/20 hover:bg-[#c5a880]/30 text-[#e6c594] rounded-lg text-xs uppercase tracking-wider font-semibold border border-[#c5a880]/30 transition-all"
          >
            Azzera Filtri
          </button>
        </div>
      )}

    </div>
  );
}
