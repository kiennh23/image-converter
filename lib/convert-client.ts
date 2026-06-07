import type { ConvertResult, ConvertSettings } from "@/types";

/**
 * Upload a single image to the convert API using XMLHttpRequest so we can
 * report upload progress (the fetch API does not expose upload progress).
 */
export function uploadAndConvert(
  file: File,
  settings: ConvertSettings,
  onProgress: (percent: number) => void,
  signal?: AbortSignal
): Promise<ConvertResult> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);
    form.append("format", settings.format);
    form.append("quality", String(settings.quality));
    form.append("mode", settings.mode);
    form.append("resizeMode", settings.resizeMode);
    if (settings.resizeValue != null) {
      form.append("resizeValue", String(settings.resizeValue));
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/convert");
    xhr.responseType = "json";

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        // Cap upload progress at 95% — the final 5% represents server encoding.
        onProgress(Math.min(95, Math.round((e.loaded / e.total) * 95)));
      }
    };

    xhr.onload = () => {
      const body = xhr.response;
      if (xhr.status >= 200 && xhr.status < 300 && body?.id) {
        onProgress(100);
        resolve(body as ConvertResult);
      } else {
        reject(new Error(body?.error || `Request failed (${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.onabort = () => reject(new DOMException("Aborted", "AbortError"));

    if (signal) {
      if (signal.aborted) {
        xhr.abort();
        return;
      }
      signal.addEventListener("abort", () => xhr.abort(), { once: true });
    }

    xhr.send(form);
  });
}

/** Read intrinsic dimensions of an image File in the browser. */
export function readImageDimensions(
  file: File
): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: 0, height: 0 });
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

/** Request a ZIP of converted outputs and trigger a browser download. */
export async function downloadZip(
  files: { id: string; name: string }[]
): Promise<void> {
  const res = await fetch("/api/zip", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ files }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error || "Failed to build ZIP");
  }
  const blob = await res.blob();
  triggerBlobDownload(blob, "converted-images.zip");
}

/** Trigger a download for a Blob with the given filename. */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
