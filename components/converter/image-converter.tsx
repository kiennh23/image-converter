"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FileRejection } from "react-dropzone";
import { Loader2, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_QUALITY } from "@/lib/constants";
import { readImageDimensions, uploadAndConvert } from "@/lib/convert-client";
import type { ConvertResult, ConvertSettings, QueuedFile } from "@/types";
import { Dropzone } from "./dropzone";
import { FileCard } from "./file-card";
import { ResultsSummary } from "./results-summary";
import { SettingsPanel } from "./settings-panel";

const DEFAULT_SETTINGS: ConvertSettings = {
  format: "webp",
  quality: DEFAULT_QUALITY,
  mode: "lossy",
  resizeMode: "none",
  resizeValue: null,
};

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export function ImageConverter() {
  const [settings, setSettings] = useState<ConvertSettings>(DEFAULT_SETTINGS);
  const [files, setFiles] = useState<QueuedFile[]>([]);
  const [isConverting, setIsConverting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Keep a ref of object URLs so we can revoke them on unmount.
  const urlsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const urls = urlsRef.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const update = useCallback(
    (id: string, patch: Partial<QueuedFile>) => {
      setFiles((prev) =>
        prev.map((f) => (f.id === id ? { ...f, ...patch } : f))
      );
    },
    []
  );

  const addFiles = useCallback((accepted: File[]) => {
    setNotice(null);
    const next: QueuedFile[] = accepted.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      urlsRef.current.add(previewUrl);
      return {
        id: makeId(),
        file,
        previewUrl,
        status: "pending",
        progress: 0,
        metadata: {
          width: 0,
          height: 0,
          format: file.type.split("/")[1] ?? "",
          size: file.size,
        },
      };
    });

    setFiles((prev) => [...prev, ...next]);

    // Populate intrinsic dimensions asynchronously.
    next.forEach(async (item) => {
      const { width, height } = await readImageDimensions(item.file);
      update(item.id, {
        metadata: {
          width,
          height,
          format: item.file.type.split("/")[1] ?? "",
          size: item.file.size,
        },
      });
    });
  }, [update]);

  const handleRejected = useCallback((rejections: FileRejection[]) => {
    const first = rejections[0]?.errors[0];
    const tooMany = rejections.some((r) =>
      r.errors.some((e) => e.code === "too-many-files")
    );
    setNotice(
      tooMany
        ? "Too many files — please upload up to 500 at a time."
        : first?.code === "file-too-large"
          ? "Some files exceed the 50MB limit and were skipped."
          : "Some files were skipped (unsupported type)."
    );
  }, []);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        urlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const clearAll = useCallback(() => {
    setFiles((prev) => {
      prev.forEach((f) => {
        URL.revokeObjectURL(f.previewUrl);
        urlsRef.current.delete(f.previewUrl);
      });
      return [];
    });
    setNotice(null);
  }, []);

  const convertAll = useCallback(async () => {
    setIsConverting(true);
    setNotice(null);

    // Snapshot the queue; process sequentially to avoid memory spikes.
    const queue = files.filter(
      (f) => f.status === "pending" || f.status === "error"
    );

    for (const item of queue) {
      update(item.id, { status: "processing", progress: 0, error: undefined });
      try {
        const result = await uploadAndConvert(item.file, settings, (p) =>
          update(item.id, { progress: p })
        );
        update(item.id, { status: "done", progress: 100, result });
      } catch (e) {
        update(item.id, {
          status: "error",
          error: e instanceof Error ? e.message : "Conversion failed",
        });
      }
    }

    setIsConverting(false);
  }, [files, settings, update]);

  const results = files
    .filter((f): f is QueuedFile & { result: ConvertResult } =>
      Boolean(f.result)
    )
    .map((f) => f.result);

  const pendingCount = files.filter(
    (f) => f.status === "pending" || f.status === "error"
  ).length;
  const hasFiles = files.length > 0;

  return (
    <div className="space-y-6">
      {!hasFiles ? (
        <Dropzone onFiles={addFiles} onRejected={handleRejected} disabled={isConverting} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Left: files */}
          <div className="space-y-4 lg:order-1">
            <Dropzone
              onFiles={addFiles}
              onRejected={handleRejected}
              disabled={isConverting}
              compact
            />

            {notice && (
              <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-600 dark:text-amber-400">
                {notice}
              </p>
            )}

            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {files.length} {files.length === 1 ? "image" : "images"}
              </p>
              <button
                type="button"
                onClick={clearAll}
                disabled={isConverting}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                Clear all
              </button>
            </div>

            <div className="space-y-3">
              {files.map((item) => (
                <FileCard key={item.id} item={item} onRemove={removeFile} />
              ))}
            </div>
          </div>

          {/* Right: settings + actions */}
          <div className="space-y-4 lg:order-2">
            <div className="lg:sticky lg:top-24 space-y-4">
              <SettingsPanel
                settings={settings}
                onChange={setSettings}
                disabled={isConverting}
              />
              <Button
                onClick={convertAll}
                disabled={isConverting || pendingCount === 0}
                size="lg"
                className="w-full"
              >
                {isConverting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Converting…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Convert {pendingCount > 0 ? pendingCount : ""}{" "}
                    {pendingCount === 1 ? "image" : "images"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {results.length > 0 && <ResultsSummary results={results} />}
    </div>
  );
}
