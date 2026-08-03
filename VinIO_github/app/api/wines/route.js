import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";
import * as xlsx from "xlsx";

let cache = {
  data: null,
  timestamp: 0,
};
const CACHE_DURATION = 1000 * 60 * 5; // 5 minuti

function mapRow(row) {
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

  let quantityVal = findValue(["Quantità", "Quantita", "Bottiglie", "N. Bottiglie", "N.Bottiglie", "Qta"]);
  let quantity = parseInt(quantityVal);
  if (isNaN(quantity)) {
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
    const cookieStore = await cookies();
    const session = cookieStore.get("vinio_session");
    if (!session || session.value !== "authenticated") {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const forceRefresh = searchParams.get("refresh") === "true";

    const now = Date.now();
    if (!forceRefresh && cache.data && now - cache.timestamp < CACHE_DURATION) {
      return NextResponse.json({ data: cache.data, source: "cache" });
    }

    let workbook;
    const googleDriveFileId = process.env.GOOGLE_DRIVE_FILE_ID;

    if (googleDriveFileId) {
      // Proviamo i 2 URL di download possibili da Google (Sheets export e Drive download)
      const urls = [
        `https://docs.google.com/spreadsheets/d/${googleDriveFileId}/export?format=xlsx`,
        `https://docs.google.com/uc?export=download&id=${googleDriveFileId}`
      ];

      let lastError = null;
      for (const url of urls) {
        try {
          const res = await fetch(url, {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            },
            redirect: "follow",
          });
          if (res.ok) {
            const arrayBuffer = await res.arrayBuffer();
            workbook = xlsx.read(new Uint8Array(arrayBuffer), { type: "array" });
            break;
          }
        } catch (err) {
          lastError = err;
        }
      }

      if (!workbook) {
        throw new Error(lastError ? lastError.message : "Impossibile scaricare l'Excel da Google Drive. Verifica che il file sia pubblico.");
      }
    } else {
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
          { error: "File Excel non trovato" },
          { status: 404 }
        );
      }

      workbook = xlsx.readFile(foundPath);
    }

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
        if (workbook.Sheets && workbook.Sheets[name]) {
          sheet = workbook.Sheets[name];
          break;
        }
      }

      if (sheet) {
        const rows = xlsx.utils.sheet_to_json(sheet);
        wineData[category] = rows.map(mapRow);
      }
    }

    cache.data = wineData;
    cache.timestamp = now;

    return NextResponse.json({ data: wineData, source: googleDriveFileId ? "google-drive" : "local-file" });
  } catch (error) {
    console.error("Errore nel parsing dei vini:", error);
    return NextResponse.json(
      { error: error.message || "Errore sconosciuto nel caricamento dei vini" },
      { status: 500 }
    );
  }
}
