"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Layers, Sparkles } from "lucide-react";
import type { CSSProperties } from "react";
import { type QuizGame, LEVEL_DIFFICULTY_TEXT } from "@/lib/quiz-content";
import GameCharacter from "./Character";
import GameIcon from "./GameIcon";
import { usePreferences } from "@/context/PreferencesContext";

const GAME_THEMES: Record<string, { wash: string; deep: string }> = {
  "eco-quiz": { wash: "#d9fbe9", deep: "#0b8f5f" },
  "waste-sorter": { wash: "#fef3c7", deep: "#b45309" },
  "recycle-match": { wash: "#cffafe", deep: "#0e7490" },
};

export default function QuizHub({ games }: { games: QuizGame[] }) {
  const { t } = usePreferences();
  return (
    <div className="page-container quiz-hub-page">
      <div className="page-heading">
        <div>
          <h1>{t("Games")}</h1>
          <p>{t("Ready to Start?")}</p>
        </div>
      </div>
      <div className="quiz-hub-grid">
        {games.map((game, index) => {
          const theme = GAME_THEMES[game.id] || { wash: `${game.accent}22`, deep: game.accent };
          return (
            <motion.div
              key={game.id}
              className={`card quiz-hub-card quiz-hub-${game.id}`}
              style={{ "--game-wash": theme.wash, "--game-deep": theme.deep } as CSSProperties}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.08 * index, type: "spring", stiffness: 200, damping: 24 }}
              whileHover={{ y: -7, scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="quiz-hub-stage">
                <span className="quiz-hub-ring quiz-hub-ring-a" aria-hidden="true" />
                <span className="quiz-hub-ring quiz-hub-ring-b" aria-hidden="true" />
                <span className="quiz-hub-emblem">
                  <GameIcon variant={game.character} size={44} />
                </span>
                <motion.span
                  className="quiz-hub-mascot"
                  animate={{ y: [0, -7, 0] }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: index * 0.4 }}
                >
                  <GameCharacter variant={game.character} mood="happy" size={104} />
                </motion.span>
                <span className="quiz-hub-dot quiz-hub-dot-a" aria-hidden="true" />
                <span className="quiz-hub-dot quiz-hub-dot-b" aria-hidden="true" />
                <span className="quiz-hub-dot quiz-hub-dot-c" aria-hidden="true" />
              </div>
              <h3>{t(game.title.en, game.title.my)}</h3>
              <p className="quiz-hub-tagline">{t(game.tagline.en, game.tagline.my)}</p>
              <div className="quiz-hub-level-pills" aria-hidden="true">
                {game.levels.map((level) => (
                  <span key={level.id} className="quiz-hub-level-pill">
                    {level.index + 1}
                  </span>
                ))}
                <span className="quiz-hub-level-pill is-more">
                  <Layers size={12} />
                </span>
              </div>
              <div className="quiz-hub-meta">
                <Sparkles size={14} />
                <span>
                  {game.levels.length} {t("Levels")} ·{" "}
                  {t(LEVEL_DIFFICULTY_TEXT[1].en, LEVEL_DIFFICULTY_TEXT[1].my)}–
                  {t(LEVEL_DIFFICULTY_TEXT[3].en, LEVEL_DIFFICULTY_TEXT[3].my)}
                </span>
              </div>
              <Link href={`/games/${game.id}`} className="app-button quiz-hub-cta">
                {t("Play now")} <ArrowRight size={15} />
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
