"use client";

import credits from "@/public/community/credits.json";
import { usePreferences } from "@/context/PreferencesContext";

export default function PhotoCredits() {
  const { t } = usePreferences();
  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>{t("Photo credits")}</h1>
          <p>
            {t(
              "Reference photographs for generated community profiles, posts, and listings. These images do not represent photographs uploaded by genuine members.",
            )}
          </p>
        </div>
      </div>
      <ol className="credit-list">
        {credits.map((photo) => (
          <li key={photo.key}>
            <strong>{photo.title}</strong>
            <p>{photo.author}</p>
            <a href={photo.source} target="_blank" rel="noreferrer">
              {t("Source on Wikimedia Commons")}
            </a>{" "}
            ·{" "}
            <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
              {photo.license}
            </a>
            <p>{photo.changes}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
