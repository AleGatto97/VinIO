"use client";

import { useState, useEffect } from "react";
import LoginScreen from "../components/LoginScreen";
import CategorySelector from "../components/CategorySelector";
import WineList from "../components/WineList";
import { Loader2, AlertCircle } from "lucide-react";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null = caricamento, true = loggato, false = non loggato
  const [wineData, setWineData] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null); // 'rossi', 'bianchi', 'spumanti', null
  const [isLoadingWines, setIsLoadingWines] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // 1. Controlla l'autenticazione all'avvio
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth");
        const data = await res.json();
        if (res.ok && data.authenticated) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch (err) {
        setIsAuthenticated(false);
      }
    }
    checkAuth();
  }, []);

  // 2. Carica i dati dei vini quando autenticato
  useEffect(() => {
    if (isAuthenticated === true) {
      loadWines();
    }
  }, [isAuthenticated]);

  const loadWines = async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoadingWines(true);
    }
    setError(null);

    try {
      const url = forceRefresh ? "/api/wines?refresh=true" : "/api/wines";
      const res = await fetch(url);
      const resData = await res.json();

      if (res.ok && resData.data) {
        setWineData(resData.data);
      } else {
        setError(resData.error || "Impossibile caricare i dati dei vini.");
      }
    } catch (err) {
      setError("Errore di connessione al server per scaricare i vini.");
    } finally {
      setIsLoadingWines(false);
      setIsRefreshing(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth", { method: "DELETE" });
      setIsAuthenticated(false);
      setWineData(null);
      setSelectedCategory(null);
    } catch (err) {
      console.error("Errore durante il logout:", err);
    }
  };

  // Schermata di caricamento sessione
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0c0a0a]">
        <Loader2 className="animate-spin text-[#c5a880] mb-4" size={40} />
        <p className="cursive text-xl text-[#bdae9c]">VinIO</p>
        <p className="text-[10px] uppercase tracking-widest text-[#bdae9c]/40 mt-1">Verifica sessione in corso</p>
      </div>
    );
  }

  // Se non è loggato, mostra la Login Screen
  if (isAuthenticated === false) {
    return <LoginScreen onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  // Se è loggato ma i vini stanno caricando per la prima volta
  if (isLoadingWines && !wineData) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0c0a0a]">
        <Loader2 className="animate-spin text-[#c5a880] mb-4" size={40} />
        <p className="cursive text-2xl text-[#f7f4eb] mb-1">Caricamento Cantina</p>
        <p className="text-xs text-[#bdae9c]/60 max-w-xs text-center font-light leading-relaxed">
          Stiamo leggendo e sincronizzando il tuo file Excel da Google Drive...
        </p>
      </div>
    );
  }

  // Se c'è un errore di caricamento dati
  if (error) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0c0a0a] p-6 text-center max-w-md mx-auto space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#e05656]/10 border border-[#e05656]/20 flex items-center justify-center text-[#e05656]">
          <AlertCircle size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="cursive text-2xl text-[#f7f4eb]">Errore Sincronizzazione</h2>
          <p className="text-sm text-[#bdae9c]/80 font-light leading-relaxed">
            {error}
          </p>
        </div>
        <div className="bg-[#181414]/60 p-4 rounded border border-[#c5a880]/15 text-xs text-[#bdae9c]/70 text-left space-y-2">
          <p className="font-semibold text-[#c5a880]">Suggerimenti per risolvere:</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Verifica che il file Excel sia presente su Google Drive e condiviso come <strong>"Chiunque abbia il link può visualizzare"</strong>.</li>
            <li>Assicurati che la variabile d'ambiente <code>GOOGLE_DRIVE_FILE_ID</code> sia configurata correttamente su Render.</li>
            <li>In modalità di sviluppo locale, assicurati che il file Excel sia salvato in <code>Cantina.xlsx</code> nella radice del progetto o che la cartella Google Drive locale sia attiva.</li>
          </ul>
        </div>
        <div className="flex gap-4 w-full">
          <button
            onClick={() => loadWines(false)}
            className="wine-button-gold flex-1 text-xs"
          >
            Riprova
          </button>
          <button
            onClick={handleLogout}
            className="wine-button-bordeaux flex-1 text-xs"
          >
            Disconnetti
          </button>
        </div>
      </div>
    );
  }

  // Vista Elenco Vini di una Categoria
  if (selectedCategory) {
    return (
      <WineList
        category={selectedCategory}
        wines={wineData?.[selectedCategory] || []}
        onBack={() => setSelectedCategory(null)}
        onRefresh={() => loadWines(true)}
        isRefreshing={isRefreshing}
      />
    );
  }

  // Vista Selettore di Categoria (Default)
  return (
    <CategorySelector
      wineData={wineData}
      onSelectCategory={(cat) => setSelectedCategory(cat)}
      onLogout={handleLogout}
    />
  );
}
