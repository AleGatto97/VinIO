import fs from "fs";
import path from "path";
import * as xlsx from "xlsx";
import { hasExpectedSheets, workbookToData, fetchWinesFromDrive } from "@/lib/wines";

// Copia di riserva generata in fase di build (output: "export").
// L'app prova prima a leggere il file aggiornato da Google Drive; questa serve se Drive non risponde.
export const dynamic = "force-static";

async function loadFromGoogleSheets(fileId) {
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
    const wb = xlsx.read(new Uint8Array(await res.arrayBuffer()), { type: "array" });
    if (!hasExpectedSheets(wb)) throw new Error("fogli attesi non trovati");
    return workbookToData(wb, xlsx);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function GET() {
  let data = null;
  let source = "local";

  try {
    data = await fetchWinesFromDrive(xlsx, {
      timeoutMs: 30000,
      referer: process.env.SITE_URL || "https://alegatto97.github.io/VinIO/",
    });
    source = "drive";
  } catch (err) {
    if (err.message !== "Drive non configurato") {
      console.warn(`[wines.json] Drive API non disponibile (${err.message})`);
    }
  }

  const sheetsId = (process.env.GOOGLE_DRIVE_FILE_ID || "").trim();
  if (!data && sheetsId) {
    try {
      data = await loadFromGoogleSheets(sheetsId);
      source = "google";
    } catch (err) {
      console.warn(`[wines.json] Google Drive non disponibile (${err.message}), uso Cantina.xlsx locale`);
    }
  }

  if (!data) {
    const localPath = path.join(process.cwd(), "Cantina.xlsx");
    const workbook = xlsx.read(fs.readFileSync(localPath), { type: "buffer" });
    data = workbookToData(workbook, xlsx);
    source = "local";
  }

  return Response.json({ data, source, updatedAt: new Date().toISOString() });
}
