"use client";

import { useState, useMemo } from "react";
import { ArrowLeft, Search, RefreshCw, SlidersHorizontal, Utensils, Calendar, Map } from "lucide-react";
import WineCard from "./WineCard";

export default function WineList({ category, wines, onBack, onRefresh, isRefreshing }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [pairingSearch, setPairingSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [pairingType, setPairingType] = useState("all"); // 'all', 'primi', 'secondi'
  const [sortBy, setSortBy] = useState("name"); // 'name', 'vintage-desc', 'quantity-desc'

  const categoryName = useMemo(() => {
    switch (category) {
      case "rossi": return "Vini Rossi";
      case "bianchi": return "Vini Bianchi";
      case "spumanti": return "Spumanti & Bollicine";
      default: return "I Vini";
    }
  }, [category]);

  const categoryColor = useMemo(() => {
    switch (category) {
      case "rossi": return "text-[#ff3b57]";
      case "bianchi": return "text-[#e6c594]";
      case "spumanti": return "text-[#f7f4eb]";
      default: return "text-[#c5a880]";
    }
  }, [category]);

  // Estrarre tutte le regioni uniche per i filtri
  const regions = useMemo(() => {
    if (!wines) return [];
    const unique = new Set(wines.map(w => w.region).filter(Boolean));
    return Array.from(unique).sort();
  }, [wines]);

  // Filtrare e ordinare i vini
  const filteredAndSortedWines = useMemo(() => {
    if (!wines) return [];
    
    return wines
      .filter((wine) => {
        // 1. Ricerca testuale per Nome o Produttore
        const matchesText = 
          wine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          wine.producer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          wine.type.toLowerCase().includes(searchTerm.toLowerCase());

        // 2. Filtro Regione
        const matchesRegion = selectedRegion ? wine.region === selectedRegion : true;

        // 3. Filtro Tipo Abbinamento (Primi vs Secondi)
        let matchesPairingType = true;
        if (pairingType === "primi") {
          matchesPairingType = !!wine.pairingsFirst;
        } else if (pairingType === "secondi") {
          matchesPairingType = !!wine.pairingsSecond;
        }

        // 4. Ricerca testuale negli Abbinamenti Cibo
        let matchesPairingSearch = true;
        if (pairingSearch) {
          const search = pairingSearch.toLowerCase();
          const firstPairings = (wine.pairingsFirst || "").toLowerCase();
          const secondPairings = (wine.pairingsSecond || "").toLowerCase();
          matchesPairingSearch = firstPairings.includes(search) || secondPairings.includes(search);
        }

        return matchesText && matchesRegion && matchesPairingType && matchesPairingSearch;
      })
      .sort((a, b) => {
        // Ordinamenti disponibili
        if (sortBy === "name") {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === "vintage-desc") {
          // Gestiamo il caso "N.V." (senza annata) portandolo in fondo
          const yearA = parseInt(a.vintage) || 0;
          const yearB = parseInt(b.vintage) || 0;
          return yearB - yearA;
        }
        if (sortBy === "quantity-desc") {
          return b.quantity - a.quantity;
        }
        return 0;
      });
  }, [wines, searchTerm, selectedRegion, pairingType, pairingSearch, sortBy]);

  return (
    <div className="min-h-screen w-full py-10 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col gap-8 animate-fade-in-up">
      
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center border-b border-[#c5a880]/15 pb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-full border border-[#c5a880]/20 text-[#bdae9c] hover:text-[#f7f4eb] hover:bg-[#c5a880]/10 transition-all"
            title="Torna alla selezione"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className={`cursive text-3xl sm:text-4xl ${categoryColor}`}>
              {categoryName}
            </h1>
            <p className="text-xs text-[#bdae9c]/60 font-light mt-0.5">
              Visualizzazione di {filteredAndSortedWines.length} vini di {wines.length} totali
            </p>
          </div>
        </div>

        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center justify-center gap-2 self-start sm:self-center text-xs uppercase tracking-wider text-[#bdae9c] hover:text-[#c5a880] disabled:opacity-50 transition-colors border border-[#c5a880]/20 rounded-full px-4 py-2 bg-[#181414]/40"
        >
          <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
          {isRefreshing ? "Aggiornamento..." : "Sincronizza Excel"}
        </button>
      </div>

      {/* Filters Panel */}
      <div className="glass-panel p-6 rounded-xl border border-[#c5a880]/10 space-y-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#c5a880] font-semibold border-b border-[#c5a880]/10 pb-3">
          <SlidersHorizontal size={14} />
          <span>Filtri & Ricerca</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* 1. Nome / Produttore */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#bdae9c]/70 flex items-center gap-1">
              <Search size={12} /> Cerca Vino/Cantina
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Es. Barolo, Collefrisio..."
              className="wine-input text-sm py-2 px-3"
            />
          </div>

          {/* 2. Cerca per Cibo */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#bdae9c]/70 flex items-center gap-1">
              <Utensils size={12} /> Cerca Abbinamento Cibo
            </label>
            <input
              type="text"
              value={pairingSearch}
              onChange={(e) => setPairingSearch(e.target.value)}
              placeholder="Es. cinghiale, formaggi, tartufo..."
              className="wine-input text-sm py-2 px-3"
            />
          </div>

          {/* 3. Filtro Regione (se non siamo spumanti o se presente) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#bdae9c]/70 flex items-center gap-1">
              <Map size={12} /> Regione
            </label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="wine-input text-sm py-2 px-3 bg-[#0c0a0a] cursor-pointer"
            >
              <option value="">Tutte le regioni</option>
              {regions.map((reg) => (
                <option key={reg} value={reg}>{reg}</option>
              ))}
            </select>
          </div>

          {/* 4. Ordinamento */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-[#bdae9c]/70 flex items-center gap-1">
              <Calendar size={12} /> Ordina Per
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="wine-input text-sm py-2 px-3 bg-[#0c0a0a] cursor-pointer"
            >
              <option value="name">Nome (A - Z)</option>
              <option value="vintage-desc">Annata (Più recente)</option>
              <option value="quantity-desc">Quantità (Più scorte)</option>
            </select>
          </div>

        </div>

        {/* Categoria Portata Filter Row */}
        <div className="flex flex-wrap gap-2 pt-2">
          <span className="text-[11px] uppercase tracking-wider text-[#bdae9c]/70 self-center mr-2">Abbinamento portata:</span>
          
          <button
            onClick={() => setPairingType("all")}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              pairingType === "all"
                ? "bg-[#c5a880] text-[#12100e] border-[#c5a880] font-medium"
                : "border-[#c5a880]/20 text-[#bdae9c] hover:bg-[#c5a880]/10"
            }`}
          >
            Tutti i piatti
          </button>
          
          <button
            onClick={() => setPairingType("primi")}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              pairingType === "primi"
                ? "bg-[#c5a880] text-[#12100e] border-[#c5a880] font-medium"
                : "border-[#c5a880]/20 text-[#bdae9c] hover:bg-[#c5a880]/10"
            }`}
          >
            Primi Piatti
          </button>
          
          <button
            onClick={() => setPairingType("secondi")}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              pairingType === "secondi"
                ? "bg-[#c5a880] text-[#12100e] border-[#c5a880] font-medium"
                : "border-[#c5a880]/20 text-[#bdae9c] hover:bg-[#c5a880]/10"
            }`}
          >
            Secondi / Formaggi
          </button>
        </div>

      </div>

      {/* Wines Grid */}
      {filteredAndSortedWines.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedWines.map((wine, index) => (
            <div key={`${wine.name}-${wine.producer}-${index}`} className="h-full">
              <WineCard wine={wine} />
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="glass-panel p-16 text-center border border-[#c5a880]/15 rounded-xl space-y-4">
          <Utensils size={48} className="mx-auto text-[#c5a880]/40" />
          <h3 className="cursive text-2xl text-[#f7f4eb]">Nessun vino trovato</h3>
          <p className="text-sm text-[#bdae9c]/60 max-w-md mx-auto">
            Nessuna bottiglia corrisponde ai filtri selezionati. Prova a modificare i criteri di ricerca o a resettare i filtri.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setPairingSearch("");
              setSelectedRegion("");
              setPairingType("all");
            }}
            className="wine-button-bordeaux text-xs py-2 px-4 mt-2"
          >
            Resetta Filtri
          </button>
        </div>
      )}

    </div>
  );
}
