import { compressImage } from "./image";

export const MAX_DOCUMENTS = 5;
export const MAX_PDF_BYTES = 600 * 1024; // PDF stays under Firestore's 1 MB document limit once base64-encoded

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("unreadable file"));
    reader.readAsDataURL(file);
  });

const isPdf = (file) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

/** A certificate or ID can be a photo (shrunk automatically) or a small PDF. */
export async function prepareDocument(file) {
  const label = file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "Document";

  if (isPdf(file)) {
    if (file.size > MAX_PDF_BYTES) {
      throw new Error(`"${file.name}" is larger than ${Math.round(MAX_PDF_BYTES / 1024)} KB. Upload a photo of it instead, or a smaller PDF.`);
    }
    return { label, kind: "pdf", dataUrl: await readAsDataUrl(file) };
  }

  if (file.type.startsWith("image/")) {
    return { label, kind: "image", dataUrl: await compressImage(file) };
  }

  throw new Error(`"${file.name}" isn't a photo or a PDF.`);
}

/** Browsers block opening data: URLs directly, so turn it into a temporary blob link. */
export function openDocument(dataUrl) {
  try {
    const [head, body] = dataUrl.split(",");
    const mime = head.match(/:(.*?);/)?.[1] || "application/octet-stream";
    const bytes = atob(body);
    const arr = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([arr], { type: mime }));
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (err) {
    console.error(err);
  }
}
