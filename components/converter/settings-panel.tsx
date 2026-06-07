"use client";

import { Settings2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Slider } from "@/components/ui/slider";
import { LOSSLESS_CAPABLE, OUTPUT_FORMATS, RESIZE_PRESETS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type {
  CompressionMode,
  ConvertSettings,
  OutputFormat,
  ResizeMode,
} from "@/types";

interface SettingsPanelProps {
  settings: ConvertSettings;
  onChange: (settings: ConvertSettings) => void;
  disabled?: boolean;
}

export function SettingsPanel({
  settings,
  onChange,
  disabled,
}: SettingsPanelProps) {
  const set = <K extends keyof ConvertSettings>(
    key: K,
    value: ConvertSettings[K]
  ) => onChange({ ...settings, [key]: value });

  const losslessSupported = LOSSLESS_CAPABLE.includes(settings.format);

  return (
    <Card className="p-6">
      <div className="mb-5 flex items-center gap-2">
        <Settings2 className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">Conversion settings</h2>
      </div>

      <div className="space-y-6">
        {/* Output format */}
        <Field label="Output format">
          <div className="grid grid-cols-4 gap-2">
            {OUTPUT_FORMATS.map((f) => (
              <button
                key={f.value}
                type="button"
                disabled={disabled}
                onClick={() => set("format", f.value as OutputFormat)}
                className={cn(
                  "rounded-lg border px-2 py-2 text-sm font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                  settings.format === f.value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-accent"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Field>

        {/* Compression mode */}
        <Field label="Compression mode">
          <SegmentedControl<CompressionMode>
            value={losslessSupported ? settings.mode : "lossy"}
            onChange={(v) => set("mode", v)}
            disabled={disabled || !losslessSupported}
            options={[
              { value: "lossy", label: "Lossy" },
              { value: "lossless", label: "Lossless" },
            ]}
          />
          <p className="mt-2 text-xs text-muted-foreground">
            {losslessSupported
              ? settings.mode === "lossless"
                ? "Best quality, larger files."
                : "Smaller files, excellent quality."
              : "Lossless is only available for WebP and PNG."}
          </p>
        </Field>

        {/* Quality */}
        <Field
          label="Quality"
          aside={
            <span className="font-mono text-sm font-semibold text-primary">
              {settings.quality}%
            </span>
          }
        >
          <Slider
            value={settings.quality}
            min={1}
            max={100}
            onChange={(v) => set("quality", v)}
            disabled={disabled || settings.mode === "lossless"}
            aria-label="Compression quality"
          />
        </Field>

        {/* Resize */}
        <Field label="Resize">
          <SegmentedControl<ResizeMode>
            value={settings.resizeMode}
            onChange={(v) =>
              onChange({
                ...settings,
                resizeMode: v,
                resizeValue:
                  v === "none" ? null : settings.resizeValue ?? 1920,
              })
            }
            disabled={disabled}
            options={[
              { value: "none", label: "Original" },
              { value: "width", label: "Width" },
              { value: "height", label: "Height" },
            ]}
          />

          {settings.resizeMode !== "none" && (
            <div className="mt-3 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={20000}
                  value={settings.resizeValue ?? ""}
                  disabled={disabled}
                  onChange={(e) =>
                    set(
                      "resizeValue",
                      e.target.value ? Number(e.target.value) : null
                    )
                  }
                  placeholder={settings.resizeMode === "width" ? "Width" : "Height"}
                  className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <span className="text-sm text-muted-foreground">px</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {RESIZE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={disabled}
                    onClick={() => set("resizeValue", preset)}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                      settings.resizeValue === preset
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-accent"
                    )}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Aspect ratio is preserved · images are never enlarged.
              </p>
            </div>
          )}
        </Field>
      </div>
    </Card>
  );
}

function Field({
  label,
  aside,
  children,
}: {
  label: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        {aside}
      </div>
      {children}
    </div>
  );
}
