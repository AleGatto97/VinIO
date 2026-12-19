"use client";

import { useState, useEffect } from "react";
import LoginScreen from "@/components/LoginScreen";
import CategorySelector from "@/components/CategorySelector";
import WineList from "@/components/WineList";
import ItalyMap from "@/components/ItalyMap";
import CellarSelector from "@/components/CellarSelector";
import { BASE_PATH } from "@/lib/basePath";
import { DRIVE_FILE_ID, DRIVE_API_KEY, fetchWinesFromDrive, CELLARS, emptyCellar } from "@/lib/wines";
import { isAuthenticated as hasSavedAuth, clearAuth } from "@/lib/auth";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [allData, setAllData] = useState(null);
  const [selectedCellar, setSelectedCellar] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedRegionMap, setSelectedRegionMap] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function checkAuthStatus() {
      try {
        if (await hasSavedAuth()) {
          setIsAuthenticated(true);
          fetchWines();
        }
      } catch (err) {
        console.error(err);
      } finally {
        setCheckingAuth(false);
      }
    }
    checkAuthStatus();
  }, []);

  const fetchWines = async (refresh = false) => {
    if (refresh) setIsRefreshing(true);
    else setLoading(true);
    setError(null);

    // 1) File aggiornato direttamente da Google Drive
    if (DRIVE_FILE_ID && DRIVE_API_KEY) {
      try {
        const xlsx = await import("xlsx");
        const data = await fetchWinesFromDrive(xlsx);
        setAllData(data);
        setLoading(false);
        setIsRefreshing(false);
        return;
      } catch (err) {
        console.warn("Drive non raggiungibile, uso la copia pubblicata:", err);
      }
    }

    // 2) Copia di riserva generata all'ultima pubblicazione
    try {
      const res = await fetch(`${BASE_PATH}/wines.json${refresh ? `?t=${Date.now()}` : ""}`, {
        cache: "no-cache",
      });
      const result = await res.json();

      if (res.ok && result.data) {
        setAllData(result.data);
      } else {
        setAllData(null);
        setError(result.error || "Errore nel caricamento del file vini");
      }
    } catch (err) {
      console.error(err);
      setAllData(null);
      setError("Impossibile scaricare i dati dei vini");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    fetchWines();
  };

  const handleLogout = () => {
    clearAuth();
    setIsAuthenticated(false);
    setSelectedCellar(null);
    setSelectedCategory(null);
    setSelectedRegionMap(null);
    setShowMap(false);
    setAllData(null);
  };

  const handleSelectRegionFromMap = (regionName) => {
    setSelectedRegionMap(regionName);
    setShowMap(false);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0d0d] text-[#c5a880]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#c5a880] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest font-medium">Caricamento Cantina...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0d0d] text-[#c5a880]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-2 border-[#c5a880] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-widest font-medium text-[#f7f4eb]">
            Sincronizzazione etichette in corso...
          </p>
        </div>
      </div>
    );
  }

  const handleChangeCellar = () => {
    setSelectedCellar(null);
    setSelectedCategory(null);
    setSelectedRegionMap(null);
    setShowMap(false);
  };

  if (!selectedCellar) {
    return (
      <main className="min-h-screen bg-[#0f0d0d]">
        <CellarSelector
          allData={allData}
          onSelectCellar={(key) => setSelectedCellar(key)}
          onLogout={handleLogout}
        />
      </main>
    );
  }

  // Dati della sola cantina scelta (Firenze o Sanremo)
  const wineData = allData?.[selectedCellar] || emptyCellar();
  const cellarName = CELLARS[selectedCellar]?.label || "";

  // Tutti i vini uniti per la ricerca su Mappa
  const allWinesCombined = wineData
    ? [...(wineData.rossi || []), ...(wineData.bianchi || []), ...(wineData.spumanti || [])]
    : [];

  return (
    <main className="min-h-screen bg-[#0f0d0d]">
      {showMap ? (
        <ItalyMap
          wineData={wineData}
          cellarName={cellarName}
          onSelectRegion={handleSelectRegionFromMap}
          onBack={() => setShowMap(false)}
        />
      ) : selectedRegionMap ? (
        <WineList
          wines={allWinesCombined.filter((w) => (w.region || "").toLowerCase().includes(selectedRegionMap.toLowerCase()))}
          categoryTitle={`Vini della Regione: ${selectedRegionMap} · ${cellarName}`}
          onBack={() => {
            setSelectedRegionMap(null);
            setShowMap(true);
          }}
          onRefresh={() => fetchWines(true)}
          isRefreshing={isRefreshing}
        />
      ) : selectedCategory ? (
        <WineList
          wines={wineData[selectedCategory] || []}
          categoryTitle={`${
            selectedCategory === "rossi"
              ? "Vini Rossi"
              : selectedCategory === "bianchi"
              ? "Vini Bianchi"
              : "Vini Spumanti"
          } · ${cellarName}`}
          onBack={() => setSelectedCategory(null)}
          onRefresh={() => fetchWines(true)}
          isRefreshing={isRefreshing}
        />
      ) : (
        <CategorySelector
          wineData={wineData}
          cellarName={cellarName}
          onChangeCellar={handleChangeCellar}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          onSelectMap={() => setShowMap(true)}
          onLogout={handleLogout}
        />
      )}
    </main>
  );
}
