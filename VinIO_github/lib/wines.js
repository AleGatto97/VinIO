// Lettura del file Excel della cantina: usata sia in build (wines.json) sia nel browser.
// Le funzioni ricevono il modulo "xlsx" come parametro, così il browser lo carica solo quando serve.

export const SHEET_MAPPING = {
  rossi: ["Rossi", "rossi"],
  bianchi: ["Bianchi", "bianchi"],
  spumanti: ["Spumanti", "spumanti", "Bollicine", "bollicine"],
};

// Le due cantine: ognuna ha i suoi fogli nel file Excel.
export const CELLARS = {
  firenze: { label: "Firenze", sheets: SHEET_MAPPING },
  sanremo: {
    label: "Sanremo",
    sheets: {
      rossi: ["Sanremo Rossi", "Sanremo rossi"],
      bianchi: ["Sanremo Bianchi", "Sanremo bianchi"],
      spumanti: ["Sanremo Spumanti", "Sanremo spumanti", "Sanremo Bollicine"],
    },
  },
};

export const emptyCellar = () => ({ rossi: [], bianchi: [], spumanti: [] });

export const DRIVE_FILE_ID = (process.env.NEXT_PUBLIC_DRIVE_FILE_ID || "").trim();
export const DRIVE_API_KEY = (process.env.NEXT_PUBLIC_DRIVE_API_KEY || "").trim();

// Estrae il file ID da qualsiasi link Google Drive/Sheets
export function extractDriveFileId(url) {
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

export function mapRow(row, categoryKey) {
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

export function hasExpectedSheets(workbook) {
  return Object.values(SHEET_MAPPING).every((names) =>
    names.some((n) => workbook?.Sheets?.[n])
  );
}

function sheetsToData(workbook, xlsx, mapping) {
  const data = emptyCellar();
  for (const [category, names] of Object.entries(mapping)) {
    const name = names.find((n) => workbook.Sheets[n]);
    if (name) {
      const rows = xlsx.utils.sheet_to_json(workbook.Sheets[name]);
      data[category] = rows.map((row) => mapRow(row, category));
    }
  }
  return data;
}

// Restituisce { firenze: {rossi, bianchi, spumanti}, sanremo: {rossi, bianchi, spumanti} }
export function workbookToData(workbook, xlsx) {
  const data = {};
  for (const [key, cellar] of Object.entries(CELLARS)) {
    data[key] = sheetsToData(workbook, xlsx, cellar.sheets);
  }
  return data;
}

// Scarica Cantina.xlsx direttamente da Google Drive (Drive API) e restituisce i vini.
export async function fetchWinesFromDrive(xlsx, { timeoutMs = 15000, referer } = {}) {
  if (!DRIVE_FILE_ID || !DRIVE_API_KEY) throw new Error("Drive non configurato");
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(DRIVE_FILE_ID)}?alt=media&key=${encodeURIComponent(DRIVE_API_KEY)}`;
    const headers = referer ? { Referer: referer } : undefined; // solo in build (la chiave è limitata al sito)
    const res = await fetch(url, { signal: controller.signal, cache: "no-store", headers });
    if (!res.ok) throw new Error(`Drive HTTP ${res.status}`);
    const workbook = xlsx.read(new Uint8Array(await res.arrayBuffer()), { type: "array" });
    if (!hasExpectedSheets(workbook)) throw new Error("fogli attesi non trovati");
    return workbookToData(workbook, xlsx);
  } finally {
    clearTimeout(timeoutId);
  }
}
