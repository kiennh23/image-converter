"use client";

import { useCallback } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { ImagePlus, UploadCloud } from "lucide-react";
import {
  DROPZONE_ACCEPT,
  MAX_FILE_SIZE,
  MAX_FILES_PER_REQUEST,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

interface DropzoneProps {
  onFiles: (files: File[]) => void;
  onRejected?: (rejections: FileRejection[]) => void;
  disabled?: boolean;
  compact?: boolean;
}

export function Dropzone({
  onFiles,
  onRejected,
  disabled,
  compact,
}: DropzoneProps) {
  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      if (accepted.length) onFiles(accepted);
      if (rejected.length) onRejected?.(rejected);
    },
    [onFiles, onRejected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: DROPZONE_ACCEPT,
    maxSize: MAX_FILE_SIZE,
    maxFiles: MAX_FILES_PER_REQUEST,
    disabled,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors",
        compact ? "px-6 py-8" : "px-6 py-16",
        isDragActive
          ? "border-primary bg-primary/5"
          : "border-border bg-muted/30 hover:border-primary/60 hover:bg-muted/50",
        disabled && "pointer-events-none opacity-60"
      )}
    >
      <input {...getInputProps()} />
      <div
        className={cn(
          "mb-4 flex items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-105",
          compact ? "h-12 w-12" : "h-16 w-16"
        )}
      >
        {isDragActive ? (
          <ImagePlus className={compact ? "h-6 w-6" : "h-8 w-8"} />
        ) : (
          <UploadCloud className={compact ? "h-6 w-6" : "h-8 w-8"} />
        )}
      </div>
      <p className={cn("font-semibold text-foreground", compact ? "text-base" : "text-lg")}>
        {isDragActive ? "Drop your images here" : "Drag & drop images here"}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        or <span className="font-medium text-primary">browse files</span> — JPG,
        PNG, WebP, AVIF, GIF, HEIC
      </p>
      {!compact && (
        <p className="mt-3 text-xs text-muted-foreground">
          Up to {MAX_FILES_PER_REQUEST} images · 50MB each · processed privately
        </p>
      )}
    </div>
  );
}
