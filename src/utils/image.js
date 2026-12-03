const MAX_SIDE = 1280; // longest edge in pixels
const MAX_CHARS = 300_000; // ~225 KB per photo, so a few fit in Firestore easily

async function loadImage(file) {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file); // also applies the phone's rotation
    } catch {
      /* fall through to <img> */
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable image"));
    };
    img.src = url;
  });
}

/** Shrinks a phone photo to a small JPEG data URL. */
export async function compressImage(file) {
  if (!file.type.startsWith("image/")) throw new Error("not an image");

  const source = await loadImage(file);
  const width = source.naturalWidth || source.width;
  const height = source.naturalHeight || source.height;

  let side = MAX_SIDE;
  let dataUrl;

  for (let attempt = 0; attempt < 4; attempt++) {
    const scale = Math.min(1, side / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);

    for (let quality = 0.8; quality >= 0.4; quality -= 0.1) {
      dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (dataUrl.length <= MAX_CHARS) {
        source.close?.();
        return dataUrl;
      }
    }
    side = Math.round(side * 0.75); // still too big: shrink the picture itself
  }

  source.close?.();
  throw new Error("photo too large");
}
