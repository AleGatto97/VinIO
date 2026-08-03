import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";
import * as xlsx from "xlsx";

// In-memory cache per evitare letture ripetute dal cloud o da disco
let cache = {
  data: null,
  timestamp: 0,
};
const CACHE_DURATION = 1000 * 60 * 5; // Cache di 5 minuti

function mapRow(row) {
  // Cerca le colonne in modo flessibile per tollerare piccoli errori di battitura
  const findValue = (possibleKeys) => {
    for (const key of Object.keys(row)) {
      const normalizedKey = key.toLowerCase().replace(/[^a-z0-9/]/g, "");
      for (const pk of possibleKeys) {
        const normalizedPk = pk.toLowerCase().replace(/[^a-z0-9/]/g, "");
        if (
          normalizedKey === normalizedPk ||
          normalizedKey.includes(normalizedPk) ||
          normalizedPk.includes(normalizedKey)
        ) {
          return row[key];
        }
      }
    }
    return "";
  };

  // Parsing della quantità
  let quantityVal = findValue(["Quantità", "Quantita", "Bottiglie", "N. Bottiglie", "N.Bottiglie", "Qta"]);
  let quantity = parseInt(quantityVal);
  if (isNaN(quantity)) {
    // Se la quantità non è indicata, diamo come default 1 se la riga esiste
    quantity = quantityVal === "" ? 1 : 0;
  }

  return {
    name: findValue(["Nome del Vino", "Nome", "Vino"]) || "Senza Nome",
    producer: findValue(["Cantina/produttore", "Cantina", "Produttore"]) || "Produttore Sconosciuto",
    region: findValue(["Regione"]) || "Non specificata",
    type: findValue(["Tipologia", "Tipo"]) || "Non specificata",
    grapes: findValue(["Uvaggio", "Uva"]) || "",
    vintage: findValue(["Annata", "Anno"]) || "N.V.",
    longevity: findValue(["Longevità", "Longevita"]) || "Media",
    aromas: findValue(["Sentori Principali", "Sentori", "Profumo"]) || "",
    pairingsFirst: findValue(["Primi", "Primo", "Abbinamento Primi"]) || "",
    pairingsSecond: findValue(["Secondi", "Secondo", "Abbinamento Secondi"]) || "",
    acquired: findValue(["Acquistato", "Acquisto"]) || "",
    quantity: quantity,
    dosage: findValue(["Dosaggio", "Dose"]) || "",
  };
}

export async function GET(request) {
  try {
    // 1. Verifica dell'autenticazione
    const cookieStore = await cookies();
    const session = cookieStore.get("vinio_session");
    if (!session || session.value !== "authenticated") {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get("refresh") === "true";

    // 2. Controllo della Cache
    const now = Date.now();
    if (!forceRefresh && cache.data && now - cache.timestamp < CACHE_DURATION) {
      return NextResponse.json({ data: cache.data, source: "cache" });
    }

    // 3. Lettura dell'Excel (Google Drive o File Locale)
    let workbook;
    const googleDriveFileId = process.env.GOOGLE_DRIVE_FILE_ID;

    if (googleDriveFileId) {
      // Caso 3a: Lettura da Google Sheets/Drive (Produzione)
      // Supporta sia file Google Sheets nativi che file Excel (.xlsx) su Drive
      const downloadUrl = `https://docs.google.com/spreadsheets/d/${googleDriveFileId}/export?format=xlsx`;
      const response = await fetch(downloadUrl, {
        headers: { "User-Agent": "Mozilla/5.0" },
        redirect: "follow",
      });
      if (!response.ok) {
        throw new Error(`Errore di download da Google Drive: ${response.status} ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      workbook = xlsx.read(new Uint8Array(arrayBuffer), { type: "array" });
    } else {
      // Caso 3b: Lettura Locale (Sviluppo su Mac dell'utente)
      // Proviamo prima il percorso locale diretto all'iCloud/Google Drive locale
      const localPaths = [
        "/Users/alessiogatto/Library/CloudStorage/GoogleDrive-alessio.gtt@gmail.com/Il mio Drive/Google Drive AG/Cantina.xlsx",
        path.join(process.cwd(), "Cantina.xlsx"),
      ];

      let foundPath = null;
      for (const p of localPaths) {
        if (fs.existsSync(p)) {
          foundPath = p;
          break;
        }
      }

      if (!foundPath) {
        return NextResponse.json(
          { error: "File Excel non trovato (nessun ID Google Drive e nessun file locale)" },
          { status: 404 }
        );
      }

      workbook = xlsx.readFile(foundPath);
    }

    // 4. Parsing dei Fogli Rossi, Bianchi e Spumanti
    const wineData = {
      rossi: [],
      bianchi: [],
      spumanti: [],
    };

    const sheetMapping = {
      rossi: ["Rossi", "rossi"],
      bianchi: ["Bianchi", "bianchi"],
      spumanti: ["Spumanti", "spumanti", "Bollicine", "bollicine"],
    };

    for (const category of Object.keys(sheetMapping)) {
      const possibleNames = sheetMapping[category];
      let sheet = null;
      for (const name of possibleNames) {
        if (workbook.Sheets[name]) {
          sheet = workbook.Sheets[name];
          break;
        }
      }

      if (sheet) {
        const rows = xlsx.utils.sheet_to_json(sheet);
        wineData[category] = rows.map(mapRow);
      }
    }

    // Aggiorniamo la cache
    cache.data = wineData;
    cache.timestamp = now;

    return NextResponse.json({ data: wineData, source: googleDriveFileId ? "google-drive" : "local-file" });
  } catch (error) {
    console.error("Errore nel parsing dei vini:", error);
    return NextResponse.json(
      { error: `Si è verificato un errore nel caricamento dei dati: ${error.message}` },
      { status: 500 }
    );
  }
}
