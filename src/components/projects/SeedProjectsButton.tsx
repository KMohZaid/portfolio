"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Database, LoaderCircle } from "lucide-react";

export function SeedProjectsButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function seed() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to import starter projects.");
      setMessage(`Imported ${result.inserted ?? 0} starter project(s).`);
      router.refresh();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Unable to import starter projects.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={busy}
        onClick={() => void seed()}
        className="inline-flex items-center gap-2 rounded-lg border border-primary/50 bg-primary/10 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/20 disabled:opacity-50"
      >
        {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Database size={15} />}
        <span>{busy ? "Importing…" : "Import starter projects"}</span>
      </button>
      {message && <p className="text-xs text-muted-foreground">{message}</p>}
    </div>
  );
}
