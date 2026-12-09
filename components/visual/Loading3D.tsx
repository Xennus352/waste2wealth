"use client";

import { usePreferences } from "@/context/PreferencesContext";

// Shared Orizon "orbit" look, sphere pieces, ceramic/glass lighting, two accents,
// super-smooth ring motion. Source:
// https://www.orizon.co/lab/loaders#look=WzYsIm9yYml0IixbImxpZ2h0IiwicmluZyIsInNwaGVyZSIsImNlcmFtaWMiLCIjZTllM2Y1IiwiIzM4YTlmZiIsIiM1NzQ0ODMiLCJ0d28iLDExNywyMDUsMTgwLDAuNDcsMS40LDAuOTUsMTAsMS4zNSwxLjA1LDEuMTIsMTQsMC4zLDAsMS4xLDAsMC44OCwwLjEyLCJzdXBlciIsInN0dWRpbyIsMC4yOCwwLjM4LDAsMCwwLjY1LCJzb2Z0IiwxLjQ2LDAsMCw0MDAsImdsb3ciLCJsaWdodCIsLTI1LCIjYjE4YmQ4IiwxLDAuNzUsMS40NSw2NV0sWzAsMS43ODUwNTY0NTI0MDkyMDE2LDcuMDc1OTIzOTY2MDkxMzI0XSxbMCwtMC4xMiwwXSw1LjczNTg5NjE5MjgyMjI0LDAuNjg5ODgxMzQ5MjI5ODQ5MiwxLDEsMF0
const ORIZON_LOOK =
  "WzYsIm9yYml0IixbImxpZ2h0IiwicmluZyIsInNwaGVyZSIsImNlcmFtaWMiLCIjZTllM2Y1IiwiIzM4YTlmZiIsIiM1NzQ0ODMiLCJ0d28iLDExNywyMDUsMTgwLDAuNDcsMS40LDAuOTUsMTAsMS4zNSwxLjA1LDEuMTIsMTQsMC4zLDAsMS4xLDAsMC44OCwwLjEyLCJzdXBlciIsInN0dWRpbyIsMC4yOCwwLjM4LDAsMCwwLjY1LCJzb2Z0IiwxLjQ2LDAsMCw0MDAsImdsb3ciLCJsaWdodCIsLTI1LCIjYjE4YmQ4IiwxLDAuNzUsMS40NSw2NV0sWzAsMS43ODUwNTY0NTI0MDkyMDE2LDcuMDc1OTIzOTY2MDkxMzI0XSxbMCwtMC4xMiwwXSw1LjczNTg5NjE5MjgyMjI0LDAuNjg5ODgxMzQ5MjI5ODQ5MiwxLDEsMF0";

const ORIZON_SRC = `https://orizon-loaders.vercel.app/v3/?embed=1#look=${ORIZON_LOOK}`;

export default function Loading3D({
  compact = false,
  label,
}: {
  compact?: boolean;
  label?: string;
}) {
  const { t } = usePreferences();

  if (compact) {
    return (
      <div className="loading-3d loading-3d-ori is-compact" role="status" aria-live="polite">
        <span className="loading-3d-mini" aria-hidden="true"><i /><i /><i /></span>
      </div>
    );
  }

  return (
    <div className="loading-3d loading-3d-ori" role="status" aria-live="polite">
      <iframe
        className="loading-3d-frame"
        src={ORIZON_SRC}
        title={label || t("Loading…")}
        allow="clipboard-write; web-share; fullscreen"
        allowFullScreen
        loading="eager"
        sandbox="allow-scripts allow-same-origin allow-downloads"
      />
      {label && <span className="loading-3d-sub">{label}</span>}
      <span className="sr-only">{t("Turning waste into wealth")}</span>
    </div>
  );
}
