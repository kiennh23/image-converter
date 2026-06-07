"use client";

import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatBytes } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { QueuedFile } from "@/types";

interface FileCardProps {
  item: QueuedFile;
  onRemove: (id: string) => void;
}

export function FileCard({ item, onRemove }: FileCardProps) {
  const { file, previewUrl, status, progress, metadata, result, error } = item;

  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-3 sm:p-4">
      {/* Thumbnail */}
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt={file.name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>

      {/* Details */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium text-foreground" title={file.name}>
            {file.name}
          </p>
          {status === "done" && result && (
            <Badge variant="success">−{result.savedPercent}%</Badge>
          )}
        </div>

        <p className="mt-0.5 text-xs text-muted-foreground">
          {metadata && metadata.width > 0
            ? `${metadata.width} × ${metadata.height} · `
            : ""}
          {formatBytes(file.size)}
          {status === "done" && result && (
            <>
              {" → "}
              <span className="font-medium text-foreground">
                {formatBytes(result.convertedSize)}
              </span>
            </>
          )}
        </p>

        {(status === "pending" || status === "processing") && (
          <div className="mt-2">
            <Progress value={status === "processing" ? progress : 0} />
          </div>
        )}

        {status === "error" && (
          <p className="mt-1 flex items-center gap-1 text-xs text-red-500">
            <AlertCircle className="h-3.5 w-3.5" />
            {error || "Conversion failed"}
          </p>
        )}
      </div>

      {/* Action / status icon */}
      <div className="flex shrink-0 items-center gap-1">
        {status === "processing" && (
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        )}
        {status === "done" && result && (
          <a
            href={result.downloadUrl}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-primary transition-colors hover:bg-primary/10"
            title="Download"
            aria-label={`Download ${result.outputName}`}
          >
            <Download className="h-5 w-5" />
          </a>
        )}
        {status === "done" && (
          <CheckCircle2 className="hidden h-5 w-5 text-success sm:block" />
        )}
        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className={cn(
            "inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
            status === "processing" && "pointer-events-none opacity-40"
          )}
          title="Remove"
          aria-label={`Remove ${file.name}`}
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
