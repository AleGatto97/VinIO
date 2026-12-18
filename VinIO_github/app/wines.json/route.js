import fs from "fs";
import path from "path";
import * as xlsx from "xlsx";

// Generato una sola volta in fase di build (output: "export").
export const dynamic = "force-static";

const SHEET_MAPPING = {
  rossi: ["Rossi", "rossi"],
  bianchi: ["Bianchi", "bianchi"],
  spumanti: ["Spumanti", "spumanti", "Bollicine", "bollicine"],
};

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

function hasExpectedSheets(workbook) {
  return Object.values(SHEET_MAPPING).every((names) =>
    names.some((n) => workbook?.Sheets?.[n])
  );
}

async function loadFromGoogle(fileId) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);
  try {
    const url = `https://docs.google.com/spreadsheets/d/${fileId}/export?format=xlsx`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = new Uint8Array(await res.arrayBuffer());
    const wb = xlsx.read(buf, { type: "array" });
    if (!hasExpectedSheets(wb)) throw new Error("fogli attesi non trovati");
    return wb;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function GET() {
  let workbook = null;
  let source = "local";

  const fileId = (process.env.GOOGLE_DRIVE_FILE_ID || "").trim();
  if (fileId) {
    try {
      workbook = await loadFromGoogle(fileId);
      source = "google";
    } catch (err) {
      console.warn(`[wines.json] Google Drive non disponibile (${err.message}), uso Cantina.xlsx locale`);
    }
  }

  if (!workbook) {
    const localPath = path.join(process.cwd(), "Cantina.xlsx");
    workbook = xlsx.read(fs.readFileSync(localPath), { type: "buffer" });
    source = "local";
  }

  const data = { rossi: [], bianchi: [], spumanti: [] };
  for (const [category, names] of Object.entries(SHEET_MAPPING)) {
    const name = names.find((n) => workbook.Sheets[n]);
    if (name) {
      const rows = xlsx.utils.sheet_to_json(workbook.Sheets[name]);
      data[category] = rows.map((row) => mapRow(row, category));
    }
  }

  return Response.json({ data, source, updatedAt: new Date().toISOString() });
}
