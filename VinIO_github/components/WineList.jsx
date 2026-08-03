"use client";

import { useState, useMemo } from "react";
import WineCard from "./WineCard";
import { Search, Utensils, RefreshCw, ArrowLeft, SlidersHorizontal, Layers } from "lucide-react";

export default function WineList({ wines, categoryTitle, onBack, onRefresh, isRefreshing }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [pairingSearch, setPairingSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [courseFilter, setCourseFilter] = useState("all");

  // Estrai tutte le regioni uniche per il filtro
  const regions = useMemo(() => {
    const set = new Set();
    wines.forEach((w) => {
      if (w.region && w.region !== "Non specificata") {
        set.add(w.region);
      }
    });
    return Array.from(set).sort();
  }, [wines]);

  // Filtraggio e ordinamento dinamico
  const filteredWines = useMemo(() => {
    return wines
      .filter((wine) => {
        // Filtro Cerca Nome / Produttore
        const matchesSearch =
          wine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          wine.producer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          wine.grapes.toLowerCase().includes(searchTerm.toLowerCase());

        // Filtro Abbinamento Cibo
        const matchesPairing =
          !pairingSearch ||
          (wine.pairingsFirst && wine.pairingsFirst.toLowerCase().includes(pairingSearch.toLowerCase())) ||
          (wine.pairingsSecond && wine.pairingsSecond.toLowerCase().includes(pairingSearch.toLowerCase())) ||
          (wine.aromas && wine.aromas.toLowerCase().includes(pairingSearch.toLowerCase()));

        // Filtro Regione
        const matchesRegion = selectedRegion === "all" || wine.region === selectedRegion;

        // Filtro Portata (Primi / Secondi)
        let matchesCourse = true;
        if (courseFilter === "primi") {
          matchesCourse = Boolean(wine.pairingsFirst && wine.pairingsFirst.trim() !== "");
        } else if (courseFilter === "secondi") {
          matchesCourse = Boolean(wine.pairingsSecond && wine.pairingsSecond.trim() !== "");
        }

        return matchesSearch && matchesPairing && matchesRegion && matchesCourse;
      })
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        if (sortBy === "producer") return a.producer.localeCompare(b.producer);
        if (sortBy === "vintage") return (b.vintage || 0) - (a.vintage || 0);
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
            title="Torna alle categorie"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </button>
          
          <div>
            <h1 className="font-serif-title text-3xl sm:text-4xl text-[#f7f4eb] tracking-wide">
              {categoryTitle}
            </h1>
            <p className="text-xs text-[#bdae9c] mt-1 font-light">
              Visualizzazione di <span className="text-[#e6c594] font-medium">{filteredWines.length}</span> di {wines.length} vini in cantina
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
          {isRefreshing ? "Sincronizzo..." : "Sincronizza Excel"}
        </button>
      </div>

      {/* Luxury Filter Control Panel */}
      <div className="glass-panel-luxury p-6 rounded-2xl space-y-5">
        
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-[#c5a880] pb-2 border-b border-[#c5a880]/15">
          <SlidersHorizontal size={15} /> Filtri e Ricerca Cantina
        </div>

        {/* Input Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Cerca Vino / Produttore */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-[#bdae9c]">Vino o Cantina</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c5a880]/60" size={15} />
              <input
                type="text"
                placeholder="Es. Barolo, Antinori..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg glass-input placeholder-[#bdae9c]/40"
              />
            </div>
          </div>

          {/* Abbinamento Cibo */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-[#bdae9c]">Abbinamento Cibo</label>
            <div className="relative">
              <Utensils className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c5a880]/60" size={15} />
              <input
                type="text"
                placeholder="Es. carne, formaggi, tartufo..."
                value={pairingSearch}
                onChange={(e) => setPairingSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg glass-input placeholder-[#bdae9c]/40"
              />
            </div>
          </div>

          {/* Regione */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium uppercase tracking-wider text-[#bdae9c]">Regione</label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg glass-input appearance-none bg-[#231c1c] text-[#f7f4eb]"
            >
              <option value="all">Tutte le regioni</option>
              {regions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg}
                </option>
              ))}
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
              <option value="quantity">Quantità (Maggiore)</option>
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
            Tutti i vini
          </button>
          
          <button
            onClick={() => setCourseFilter("primi")}
            className={`px-3 py-1 rounded-full text-xs transition-all border ${
              courseFilter === "primi"
                ? "bg-[#c5a880] text-[#120f0f] border-[#c5a880] font-semibold"
                : "bg-[#231c1c] text-[#bdae9c] border-[#c5a880]/20 hover:border-[#c5a880]/50"
            }`}
          >
            Ideale per Primi Piatti
          </button>
          
          <button
            onClick={() => setCourseFilter("secondi")}
            className={`px-3 py-1 rounded-full text-xs transition-all border ${
              courseFilter === "secondi"
                ? "bg-[#c5a880] text-[#120f0f] border-[#c5a880] font-semibold"
                : "bg-[#231c1c] text-[#bdae9c] border-[#c5a880]/20 hover:border-[#c5a880]/50"
            }`}
          >
            Ideale per Secondi & Formaggi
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
          <p className="text-xs text-[#bdae9c] mt-1">Prova a modificare i filtri di ricerca per trovare quello che cerchi.</p>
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
