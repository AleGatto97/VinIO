"use client";

import { useState, useEffect } from "react";
import LoginScreen from "@/components/LoginScreen";
import CategorySelector from "@/components/CategorySelector";
import WineList from "@/components/WineList";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [wineData, setWineData] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Verifichiamo se l'utente è già autenticato
  useEffect(() => {
    async function checkAuthStatus() {
      try {
        const localAuth = localStorage.getItem("vinio_auth");
        const res = await fetch("/api/auth");
        const data = await res.json();

        if (data.authenticated || localAuth === "authenticated") {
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

    try {
      const res = await fetch(`/api/wines${refresh ? "?refresh=true" : ""}`);
      const result = await res.json();

      if (res.ok && result.data) {
        setWineData(result.data);
      } else {
        // Se non trova i vini, usa una struttura di default vuota per non far crashare la pagina
        setWineData({ rossi: [], bianchi: [], spumanti: [] });
        setError(result.error || "Errore nel caricamento del file vini");
      }
    } catch (err) {
      console.error(err);
      setWineData({ rossi: [], bianchi: [], spumanti: [] });
      setError("Impossibile connettersi al server per scaricare i dati");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    fetchWines();
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem("vinio_auth");
      await fetch("/api/auth", { method: "DELETE" });
    } catch (err) {
      console.error(err);
    }
    setIsAuthenticated(false);
    setSelectedCategory(null);
    setWineData(null);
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

  return (
    <main className="min-h-screen bg-[#0f0d0d]">
      {selectedCategory && wineData ? (
        <WineList
          wines={wineData[selectedCategory] || []}
          categoryTitle={
            selectedCategory === "rossi"
              ? "Vini Rossi"
              : selectedCategory === "bianchi"
              ? "Vini Bianchi"
              : "Vini Spumanti"
          }
          onBack={() => setSelectedCategory(null)}
          onRefresh={() => fetchWines(true)}
          isRefreshing={isRefreshing}
        />
      ) : (
        <CategorySelector
          wineData={wineData || { rossi: [], bianchi: [], spumanti: [] }}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          onLogout={handleLogout}
        />
      )}
    </main>
  );
}
