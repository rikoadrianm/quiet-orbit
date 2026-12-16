"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { ThemePreference } from "@/domain/types";
import { QuietButton, SanctuaryCard } from "@/components/ui/primitives";
import { useSanctuary } from "@/state/sanctuary-context";

export default function SettingsPage() {
  const {
    snapshot,
    updatePreferences,
    exportWorkspaceJson,
    importWorkspaceJson,
    resetToSeed,
    resetToEmpty,
  } = useSanctuary();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);

  const showNotice = (kind: "ok" | "error", text: string) => {
    setStatusMessage({ kind, text });
    setTimeout(() => setStatusMessage(null), 4500);
  };

  const handleDownloadBackup = () => {
    const json = exportWorkspaceJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `quiet-orbit-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showNotice("ok", "Exported your personal sanctuary JSON backup.");
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importWorkspaceJson(text);
      showNotice("ok", "Workspace restored safely from backup.");
    } catch {
      showNotice(
        "error",
        "Could not read that file. Please select a valid QuietOrbit JSON export."
      );
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif-editorial text-3xl font-normal tracking-tight text-[var(--text-primary)]">
          Settings &amp; Data Vault
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Tune your sensory environment and keep full ownership of your data.
        </p>
      </header>

      {statusMessage ? (
        <div
          className={`rounded-xl border px-4 py-3 text-xs ${
            statusMessage.kind === "ok"
              ? "border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] text-[var(--accent-primary)]"
              : "border-[var(--accent-warm)]/40 bg-[var(--accent-warm-soft)] text-[var(--accent-warm)]"
          }`}
        >
          {statusMessage.text}
        </div>
      ) : null}

      {/* Sanctuary Preferences */}
      <SanctuaryCard>
        <h2 className="text-base font-semibold text-[var(--text-primary)]">
          Sanctuary Preferences
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Display Name
            </label>
            <input
              type="text"
              value={snapshot.preferences.displayName}
              onChange={(e) =>
                updatePreferences({ displayName: e.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Color Palette
            </label>
            <select
              value={snapshot.preferences.theme}
              onChange={(e) =>
                updatePreferences({
                  theme: e.target.value as ThemePreference,
                })
              }
              className="mt-1.5 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            >
              <option value="light">Warm Paper &amp; Sage (Light)</option>
              <option value="dark">Charcoal &amp; Moss (Dark)</option>
              <option value="system">Match System Preference</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Daily Priority Cap (Today&apos;s Top N)
            </label>
            <input
              type="number"
              min={1}
              max={5}
              value={snapshot.preferences.dailyFocusCap}
              onChange={(e) =>
                updatePreferences({
                  dailyFocusCap: Math.min(
                    5,
                    Math.max(1, Number(e.target.value) || 3)
                  ),
                })
              }
              className="font-mono-quiet mt-1.5 w-28 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              Limits daily pinned priorities (1–5) to protect calm focus.
            </p>
          </div>
        </div>
      </SanctuaryCard>

      {/* Data Vault */}
      <SanctuaryCard>
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 text-[var(--accent-primary)]" />
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Local-First Data Vault
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Everything lives in your browser&apos;s local storage under a
              versioned schema (<code className="font-mono-quiet">v1</code>),
              and our Repository layer is structured so cloud sync (e.g.,
              Netlify DB + Auth) can be plugged in cleanly in Phase 2.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <QuietButton variant="primary" onClick={handleDownloadBackup}>
            <Download className="h-4 w-4" />
            Export JSON Backup
          </QuietButton>

          <QuietButton
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            Import JSON Backup
          </QuietButton>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileImport}
            className="hidden"
          />

          <QuietButton
            variant="secondary"
            onClick={() => {
              resetToSeed();
              showNotice("ok", "Restored starter demo sanctuary data.");
            }}
          >
            <RefreshCw className="h-4 w-4" />
            Load Demo Data
          </QuietButton>

          <QuietButton
            variant="ghost"
            onClick={() => {
              resetToEmpty();
              showNotice("ok", "Cleared workspace to a fresh blank slate.");
            }}
          >
            <Trash2 className="h-4 w-4 text-[var(--accent-warm)]" />
            Start Fresh (Empty)
          </QuietButton>
        </div>
      </SanctuaryCard>
    </div>
  );
}
