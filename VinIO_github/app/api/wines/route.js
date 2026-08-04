import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "fs";
import path from "path";
import * as xlsx from "xlsx";

let cache = {
  data: null,
  timestamp: 0,
};
const CACHE_DURATION = 1000 * 60 * 5;

// Estrae il file ID da qualsiasi link Google Drive/Sheets
function extractDriveFileId(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  // Formato: https://drive.google.com/file/d/FILE_ID/view...
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return fileMatch[1];
  // Formato: https://drive.google.com/open?id=FILE_ID
  const openMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (openMatch) return openMatch[1];
  // Formato diretto (solo l'ID)
  if (/^[a-zA-Z0-9_-]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

function mapRow(row, categoryKey) {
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

  // PDF — accetta il link Drive completo o solo l'ID
  const pdfRaw = findValue(["PDF", "Scheda PDF", "Scheda Tecnica", "SchedaPDF"]);
  const pdfFileId = extractDriveFileId(pdfRaw);
  const pdfPreviewUrl = pdfFileId
    ? `https://drive.google.com/file/d/${pdfFileId}/preview`
    : null;
  const pdfViewUrl = pdfFileId
    ? `https://drive.google.com/file/d/${pdfFileId}/view`
    : null;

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
    category: categoryKey, // 'rossi', 'bianchi', 'spumanti'
    pdfPreviewUrl,  // URL per iframe preview (Google Drive viewer)
    pdfViewUrl,     // URL per aprire in una nuova scheda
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
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        const url = `https://docs.google.com/spreadsheets/d/${googleDriveFileId}/export?format=xlsx`;
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            "User-Agent": "Mozilla/5.0",
          },
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const arrayBuffer = await res.arrayBuffer();
          workbook = xlsx.read(new Uint8Array(arrayBuffer), { type: "array" });
        }
      } catch (err) {
        console.warn("Google Drive timeout, fallback locale");
      }
    }

    if (!workbook) {
      const localPath = path.join(process.cwd(), "Cantina.xlsx");
      if (fs.existsSync(localPath)) {
        workbook = xlsx.readFile(localPath);
      } else {
        const macPath = "/Users/alessiogatto/Library/CloudStorage/GoogleDrive-alessio.gtt@gmail.com/Il mio Drive/Google Drive AG/Cantina.xlsx";
        if (fs.existsSync(macPath)) {
          workbook = xlsx.readFile(macPath);
        }
      }
    }

    if (!workbook) {
      return NextResponse.json(
        { error: "Impossibile trovare il file Excel dei vini" },
        { status: 404 }
      );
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
        wineData[category] = rows.map((row) => mapRow(row, category));
      }
    }

    cache.data = wineData;
    cache.timestamp = now;

    return NextResponse.json({ data: wineData, source: "success" });
  } catch (error) {
    console.error("Errore nel parsing dei vini:", error);
    return NextResponse.json(
      { error: error.message || "Errore sconosciuto" },
      { status: 500 }
    );
  }
}
