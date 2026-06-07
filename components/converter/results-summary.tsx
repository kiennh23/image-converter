"use client";

import { useState } from "react";
import { Archive, Loader2, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { downloadZip } from "@/lib/convert-client";
import { formatBytes, savedPercent } from "@/lib/utils";
import type { ConvertResult } from "@/types";

interface ResultsSummaryProps {
  results: ConvertResult[];
}

export function ResultsSummary({ results }: ResultsSummaryProps) {
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (results.length === 0) return null;

  const originalTotal = results.reduce((s, r) => s + r.originalSize, 0);
  const convertedTotal = results.reduce((s, r) => s + r.convertedSize, 0);
  const totalSaved = savedPercent(originalTotal, convertedTotal);

  async function handleZip() {
    setError(null);
    setZipping(true);
    try {
      await downloadZip(results.map((r) => ({ id: r.id, name: r.outputName })));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to build ZIP");
    } finally {
      setZipping(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-3 gap-6">
          <Stat label="Original" value={formatBytes(originalTotal)} />
          <Stat label="Converted" value={formatBytes(convertedTotal)} />
          <Stat
            label="Saved"
            value={`${totalSaved}%`}
            accent
            icon={<TrendingDown className="h-4 w-4" />}
          />
        </div>

        {results.length > 1 && (
          <Button onClick={handleZip} disabled={zipping} size="lg">
            {zipping ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Archive className="h-5 w-5" />
            )}
            Download all ({results.length}) as ZIP
          </Button>
        )}
      </div>
      {error && (
        <p className="border-t border-border bg-red-500/5 px-6 py-2 text-sm text-red-500">
          {error}
        </p>
      )}
    </Card>
  );
}

function Stat({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string;
  accent?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p
        className={`mt-1 flex items-center gap-1 text-xl font-bold ${
          accent ? "text-success" : "text-foreground"
        }`}
      >
        {icon}
        {value}
      </p>
    </div>
  );
}
