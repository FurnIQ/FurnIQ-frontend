// services/fileService.ts
//
// Downloads the backend's PDFs (and the design image) to the phone, and hands files to the
// iOS/Android share sheet. The backend builds the documents; this file only fetches and shares.
//
//   GET /projects/:id/quote-pdf      (client-facing, free, needs an estimate)
//   GET /projects/:id/materials-pdf  (shopping list, free, needs a confirmed breakdown)
//
// Targets:
//   "cache"     -> temporary copy, used right before sharing
//   "documents" -> the app's Documents folder, used by Download. It always works, but it only
//                  shows up in the iOS Files app once a dev build has the expo-file-system
//                  config plugin (enableFileSharing). In Expo Go the file is saved but not
//                  visible, so Download looks like it did nothing there.
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { zipSync } from "fflate";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "./api";

export type FileTarget = "cache" | "documents";

const FOLDER = "deliverables";

function safeName(s: string) {
  return (
    s
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() || "file"
  );
}

async function downloadFile(
  url: string,
  fileName: string,
  target: FileTarget,
  withAuth: boolean,
): Promise<File> {
  const dir = new Directory(
    target === "cache" ? Paths.cache : Paths.document,
    FOLDER,
  );
  dir.create({ idempotent: true, intermediates: true });

  const dest = new File(dir, fileName);
  if (dest.exists) dest.delete();

  const headers: Record<string, string> = {};
  if (withAuth) {
    const token = await AsyncStorage.getItem("token");
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  // foreground: these are short downloads, no need for an iOS background session
  const task = File.createDownloadTask(url, dest, {
    headers,
    sessionType: "foreground",
  });
  await task.downloadAsync();

  if (!dest.exists) throw new Error("Download failed.");
  return dest;
}

// A non-2xx response may still get written to disk as an error body, so confirm it is
// really a PDF ("%PDF") before handing it to the user.
async function assertPdf(file: File): Promise<File> {
  const bytes = await file.bytes();
  const isPdf =
    bytes.length > 4 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46;
  if (!isPdf) {
    file.delete();
    throw new Error("The server did not return a PDF.");
  }
  return file;
}

export async function downloadQuotePdf(
  projectId: string,
  baseName: string,
  target: FileTarget = "cache",
): Promise<File> {
  const file = await downloadFile(
    `${API_URL}/projects/${projectId}/quote-pdf`,
    `${safeName(baseName)}-quote.pdf`,
    target,
    true,
  );
  return assertPdf(file);
}

export async function downloadMaterialsPdf(
  projectId: string,
  baseName: string,
  target: FileTarget = "cache",
): Promise<File> {
  const file = await downloadFile(
    `${API_URL}/projects/${projectId}/materials-pdf`,
    `${safeName(baseName)}-cut-list.pdf`,
    target,
    true,
  );
  return assertPdf(file);
}

// The design image is a plain public URL, so no auth header.
export async function downloadDesignImage(
  imageUrl: string,
  baseName: string,
  target: FileTarget = "cache",
): Promise<File> {
  const ext =
    imageUrl
      .split("?")[0]
      .match(/\.(png|jpe?g|webp)$/i)?.[0]
      .toLowerCase() ?? ".png";
  console.log(imageUrl);
  return downloadFile(
    imageUrl,
    `${safeName(baseName)}-design${ext}`,
    target,
    false,
  );
}

// "All files": downloads the quote PDF, the cut list PDF and (if there is one) the design image
// into the cache in parallel, bundles them into one zip with fflate (pure JS, runs in Expo Go),
// then removes the temporary copies. The files are already compressed (PDF, PNG), so the zip
// just stores them (level 0), which is fast and loses nothing.
// Any failed download throws, so a zip is never half-empty.
export async function downloadAllZip(
  projectId: string,
  imageUrl: string | null,
  baseName: string,
  target: FileTarget = "cache",
): Promise<File> {
  const [quote, materials, image] = await Promise.all([
    downloadQuotePdf(projectId, baseName, "cache"),
    downloadMaterialsPdf(projectId, baseName, "cache"),
    imageUrl
      ? downloadDesignImage(imageUrl, baseName, "cache")
      : Promise.resolve(null),
  ]);

  const entries: Record<string, Uint8Array> = {
    [quote.name]: await quote.bytes(),
    [materials.name]: await materials.bytes(),
  };
  if (image) entries[image.name] = await image.bytes();

  const zipped = zipSync(entries, { level: 0 });

  const dir = new Directory(
    target === "cache" ? Paths.cache : Paths.document,
    FOLDER,
  );
  dir.create({ idempotent: true, intermediates: true });

  const zipFile = new File(dir, `${safeName(baseName)}-deliverables.zip`);
  if (zipFile.exists) zipFile.delete();
  zipFile.write(zipped);

  // the individual temporary copies are no longer needed
  [quote, materials, image].forEach((f) => {
    if (f && f.exists) f.delete();
  });

  return zipFile;
}

export async function shareFile(file: File) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing is not available on this device.");
  }
  await Sharing.shareAsync(file.uri, { dialogTitle: file.name });
}
