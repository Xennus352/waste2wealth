"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Coins,
  Flame,
  Leaf,
  Lock,
  Music2,
  Music4,
  Recycle,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import {
  quizStreams,
  LEVEL_DIFFICULTY_TEXT,
  type QuizGame,
  type QuizLevel,
  type QuizQuestion,
  type QuizText,
} from "@/lib/quiz-content";
import { playGameSfx, startGameMusic, stopGameMusic } from "@/lib/game-audio";
import GameCharacter from "./Character";
import GameIcon from "./GameIcon";
import ItemIcon, { itemIconKind } from "./ItemIcon";
import RewardCelebration from "./RewardCelebration";

type Phase = "select" | "playing" | "result";
type ChoiceQuestion = Extract<QuizQuestion, { kind: "choice" }>;
type SortQuestion = Extract<QuizQuestion, { kind: "sort" }>;
type MatchQuestion = Extract<QuizQuestion, { kind: "match" }>;
type Best = { score: number; stars: number };

const POINTS_PER_CORRECT = 10;
const DIFFICULTY_POINTS: Record<1 | 2 | 3, number> = { 1: 8, 2: 16, 3: 28 };

const BURST_COLORS: Record<string, string[]> = {
  "eco-quiz": ["#34d399", "#a3e635", "#f5b301", "#7bf0b4", "#fef3c7"],
  "waste-sorter": ["#fbbf24", "#f59e0b", "#fde68a", "#34d399", "#fb7185"],
  "recycle-match": ["#22d3ee", "#5eead4", "#a3e635", "#38bdf8", "#e0f2fe"],
};

const STREAM_META: Record<string, { icon: typeof Recycle; tone: string }> = {
  recycle: { icon: Recycle, tone: "recycle" },
  compost: { icon: Leaf, tone: "compost" },
  trash: { icon: Trash2, tone: "trash" },
  hazardous: { icon: AlertTriangle, tone: "hazardous" },
};

const bestKey = (userId: string | undefined, gameId: string, levelId: string) =>
  `w2w:quiz-best:${userId || "guest"}:${gameId}:${levelId}`;

function readBest(key: string): Best | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { score?: number; stars?: number };
    if (typeof parsed.score !== "number") return null;
    return { score: parsed.score, stars: typeof parsed.stars === "number" ? parsed.stars : 0 };
  } catch {
    return null;
  }
}

function writeBest(key: string, value: Best) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* best-effort local progress */
  }
}

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededShuffle<T>(items: T[], seed: number) {
  const copy = [...items];
  let state = seed || 1;
  for (let index = copy.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swap = state % (index + 1);
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function streamLabel(id: string): QuizText {
  return quizStreams.find((stream) => stream.id === id)?.label || { en: id, my: id };
}

function BurstOverlay({
  trigger,
  colors,
  big = false,
}: {
  trigger: number;
  colors: string[];
  big?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!trigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = big ? 110 : 30;
    const particles = Array.from({ length: count }, (_, index) => ({
      x: rect.width / 2 + (Math.random() - 0.5) * rect.width * 0.24,
      y: rect.height * (big ? 0.3 : 0.5),
      vx: (Math.random() - 0.5) * (big ? 9 : 5.4),
      vy: (Math.random() - 0.72) * (big ? 8.5 : 5),
      size: 3 + Math.random() * (big ? 6 : 3.4),
      stretch: 0.5 + Math.random(),
      color: colors[index % colors.length],
      life: 1,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
    }));

    let frame = 0;
    const tick = () => {
      context.clearRect(0, 0, rect.width, rect.height);
      let alive = false;
      for (const particle of particles) {
        particle.life -= big ? 0.011 : 0.02;
        if (particle.life <= 0) continue;
        alive = true;
        particle.vy += 0.15;
        particle.vx *= 0.992;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.rotation += particle.spin;
        context.save();
        context.globalAlpha = Math.max(0, particle.life);
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;
        context.fillRect(
          -particle.size / 2,
          (-particle.size * particle.stretch) / 2,
          particle.size,
          particle.size * particle.stretch,
        );
        context.restore();
      }
      if (alive) frame = window.requestAnimationFrame(tick);
      else context.clearRect(0, 0, rect.width, rect.height);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [trigger, big, colors]);

  return <canvas ref={canvasRef} className="quiz-burst-canvas" aria-hidden="true" />;
}

function MatchBoard({
  question,
  onPair,
  onComplete,
  t,
}: {
  question: MatchQuestion;
  onPair: () => void;
  onComplete: () => void;
  t: (text: string, myanmarOverride?: string) => string;
}) {
  const deck = useMemo(() => {
    const cards = [
      ...question.pairs.map((pair) => ({
        key: `i-${pair.id}`,
        pairId: pair.id,
        side: "item" as const,
        label: pair.item,
      })),
      ...question.pairs.map((pair) => ({
        key: `s-${pair.id}`,
        pairId: pair.id,
        side: "stream" as const,
        label: streamLabel(pair.answerStreamId),
      })),
    ];
    return seededShuffle(cards, hashString(question.id));
  }, [question]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [firstKey, secondKey] = flipped;
    const first = deck.find((card) => card.key === firstKey);
    const second = deck.find((card) => card.key === secondKey);
    if (!first || !second) return;
    const isPair = first.pairId === second.pairId && first.side !== second.side;
    const timer = window.setTimeout(
      () => {
        if (isPair) {
          setMatched((current) => [...current, firstKey, secondKey]);
          onPair();
        }
        setFlipped([]);
      },
      isPair ? 420 : 950,
    );
    return () => window.clearTimeout(timer);
  }, [flipped, deck, onPair]);

  useEffect(() => {
    if (matched.length && matched.length === deck.length) onComplete();
  }, [matched, deck.length, onComplete]);

  const flip = (key: string) => {
    if (flipped.length >= 2 || flipped.includes(key) || matched.includes(key)) return;
    playGameSfx("click");
    setFlipped((current) => [...current, key]);
  };

  return (
    <div className="quiz-memory" role="group" aria-label={t("Match the pair")}>
      {deck.map((card) => {
        const isUp = flipped.includes(card.key) || matched.includes(card.key);
        const isMatched = matched.includes(card.key);
        return (
          <button
            key={card.key}
            type="button"
            className={`quiz-memory-card ${isUp ? "is-up" : ""} ${isMatched ? "is-matched" : ""}`}
            onClick={() => flip(card.key)}
            aria-pressed={isUp}
            disabled={isMatched}
          >
            <span className="quiz-memory-inner">
              <span className="quiz-memory-face quiz-memory-back" aria-hidden="true">
                <Sparkles size={18} />
              </span>
              <span className="quiz-memory-face quiz-memory-front">
                {card.side === "stream" ? (
                  (() => {
                    const StreamIcon = STREAM_META[card.label.en.toLowerCase()]?.icon;
                    return StreamIcon ? <StreamIcon size={26} /> : <ItemIcon kind={itemIconKind(card.label.en)} size={28} />;
                  })()
                ) : (
                  <ItemIcon kind={itemIconKind(card.label.en)} size={30} />
                )}
                <span className="quiz-memory-label">{t(card.label.en, card.label.my)}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function QuizGame({ game, levelId }: { game: QuizGame; levelId?: string | null }) {
  const { t } = usePreferences();
  const user = useAuth();
  const [phase, setPhase] = useState<Phase>("select");
  const [level, setLevel] = useState<QuizLevel | null>(() => game.levels.find((item) => item.id === levelId) || null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const comboRef = useRef(0);
  const [matchedCount, setMatchedCount] = useState(0);
  const [burst, setBurst] = useState(0);
  const [best, setBest] = useState<Best | null>(null);
  const [starMap, setStarMap] = useState<Record<string, number>>({});
  const [musicOn, setMusicOn] = useState(true);
  const [rewardPoints, setRewardPoints] = useState<number | null>(null);
  const [rewardAwarded, setRewardAwarded] = useState(false);
  const [rewardPending, setRewardPending] = useState(false);
  const [resultStars, setResultStars] = useState(0);
  const [celebration, setCelebration] = useState(false);

  const colors = BURST_COLORS[game.id] || BURST_COLORS["eco-quiz"];

  const refreshStars = useCallback(() => {
    const next: Record<string, number> = {};
    for (const item of game.levels) {
      const saved = readBest(bestKey(user?.id, game.id, item.id));
      if (saved) next[item.id] = saved.stars;
    }
    setStarMap(next);
  }, [game.id, game.levels, user?.id]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => refreshStars());
    return () => window.cancelAnimationFrame(frame);
  }, [refreshStars, phase]);

  useEffect(() => () => stopGameMusic(), []);

  // Moving from the level select to a question or the result card replaces the
  // page content. On phones the old scroll offset could leave the result
  // heading hidden under the sticky top bar, so reset to the top each phase.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [phase]);

  const question = level ? level.questions[Math.min(index, level.questions.length - 1)] : null;
  const isLast = !!level && !!question && index >= level.questions.length - 1;
  const scoringSteps = level ? level.questions.reduce((sum, item) => sum + (item.kind === "match" ? item.pairs.length : 1), 0) : 0;
  // Every correct answer also earns a combo bonus of up to +10 on top of the
  // base points, so the reachable maximum must include that bonus. Without it
  // a perfect run reported impossible scores such as "70 out of 50".
  const comboBonusMax = Array.from({ length: scoringSteps }, (_, step) => Math.min(step, 5) * 2).reduce((sum, value) => sum + value, 0);
  const maxScore = scoringSteps * POINTS_PER_CORRECT + comboBonusMax;
  const totalSteps = level?.questions.length || 1;
  const progress =
    phase === "select" || !question || !level
      ? 0
      : question.kind === "match"
        ? Math.min(1, matchedCount / question.pairs.length)
        : (index + (answered ? 1 : 0)) / totalSteps;

  const award = useCallback((correct: boolean) => {
    if (correct) {
      comboRef.current += 1;
      setCombo(comboRef.current);
      setScore((value) => value + POINTS_PER_CORRECT + Math.min(comboRef.current - 1, 5) * 2);
      setBurst((value) => value + 1);
    } else {
      comboRef.current = 0;
      setCombo(0);
    }
  }, []);

  const handleMatchPair = useCallback(() => {
    award(true);
    setMatchedCount((value) => value + 1);
  }, [award]);

  const handleMatchComplete = useCallback(() => {
    setAnswered(true);
    setWasCorrect(true);
  }, []);

  function startLevel(next: QuizLevel) {
    setBest(readBest(bestKey(user?.id, game.id, next.id)));
    setLevel(next);
    setIndex(0);
    setPicked(null);
    setAnswered(false);
    setWasCorrect(false);
    setScore(0);
    setCombo(0);
    comboRef.current = 0;
    setMatchedCount(0);
    setBurst(0);
    setRewardPoints(null);
    setRewardAwarded(false);
    setRewardPending(false);
    setResultStars(0);
    setCelebration(false);
    setPhase("playing");
    stopGameMusic();
    if (musicOn) startGameMusic(game.id);
  }

  async function finish() {
    const ratio = maxScore > 0 ? Math.min(1, score / maxScore) : 0;
    const earned = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : score > 0 ? 1 : 0;
    if (level) {
      const key = bestKey(user?.id, game.id, level.id);
      const previous = readBest(key);
      writeBest(key, {
        score: Math.max(score, previous?.score ?? 0),
        stars: Math.max(earned, previous?.stars ?? 0),
      });
      setBest(readBest(key));
    }
    playGameSfx("celebrate");
    setBurst((value) => value + 1);
    setPhase("result");
    setResultStars(earned);
    setRewardPoints(null);
    setRewardAwarded(false);
    setCelebration(false);

    if (earned > 0 && level && user) {
      setRewardPending(true);
      try {
        const response = await fetch("/api/game-reward", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId: game.id, levelId: level.id, stars: earned }),
        });
        const data = (await response.json()) as { points?: number; awarded?: boolean };
        if (response.ok) {
          setRewardPoints(data.points ?? 0);
          setRewardAwarded(!!data.awarded);
          if (data.awarded && (data.points ?? 0) > 0) setCelebration(true);
          window.dispatchEvent(new Event("w2w:refresh-user"));
        }
      } catch {
        /* reward will be claimed on the next completed run */
      } finally {
        setRewardPending(false);
      }
    }
  }

  const closeCelebration = useCallback(() => setCelebration(false), []);

  function chooseOption(optionId: string) {
    if (phase !== "playing" || !question || question.kind !== "choice" || answered) return;
    const correct = optionId === question.answerOptionId;
    setPicked(optionId);
    setAnswered(true);
    setWasCorrect(correct);
    award(correct);
    playGameSfx(correct ? "correct" : "wrong");
  }

  function chooseStream(streamId: string) {
    if (phase !== "playing" || !question || question.kind !== "sort" || answered) return;
    const correct = streamId === question.answerStreamId;
    setPicked(streamId);
    setAnswered(true);
    setWasCorrect(correct);
    award(correct);
    playGameSfx(correct ? "correct" : "wrong");
  }

  function next() {
    if (!question || !level) return;
    if (isLast) finish();
    else {
      setIndex((value) => value + 1);
      setPicked(null);
      setAnswered(false);
      setWasCorrect(false);
      setMatchedCount(0);
      playGameSfx("transition");
    }
  }

  function toggleMusic() {
    const nextValue = !musicOn;
    setMusicOn(nextValue);
    if (nextValue && phase === "playing") startGameMusic(game.id);
    else stopGameMusic();
  }

  const mood = phase === "result" ? "celebrate" : answered ? (wasCorrect ? "happy" : "sorry") : "idle";
  const nextLevel = level ? game.levels[level.index + 1] : null;
  const totalStars = Object.values(starMap).reduce((sum, value) => sum + value, 0);

  return (
    <div className={`page-container quiz-page quiz-theme-${game.id}`}>
      <div className="quiz-ambient" aria-hidden="true">
        <span className="quiz-ambient-orb quiz-ambient-orb-a" />
        <span className="quiz-ambient-orb quiz-ambient-orb-b" />
        <span className="quiz-ambient-orb quiz-ambient-orb-c" />
        <span className="quiz-ambient-ring" />
      </div>

      <div className="page-heading">
        <div>
          <h1>{level && phase !== "select" ? t(level.title.en, level.title.my) : t(game.title.en, game.title.my)}</h1>
          <p>{level && phase !== "select" ? t(level.subtitle.en, level.subtitle.my) : t(game.tagline.en, game.tagline.my)}</p>
        </div>
        <div className="ops-heading-actions quiz-heading-actions">
          <button
            type="button"
            className="app-button secondary quiz-music-toggle"
            onClick={toggleMusic}
            aria-pressed={musicOn}
            aria-label={t(musicOn ? "Mute music" : "Play music")}
            title={t(musicOn ? "Mute music" : "Play music")}
          >
            {musicOn ? <Music2 size={15} /> : <Music4 size={15} />}
            <span>{t(musicOn ? "Music on" : "Music off")}</span>
          </button>
          {phase !== "select" && level && (
            <button className="app-button secondary" onClick={() => setPhase("select")}>
              <ArrowLeft size={15} /> {t("Back to levels")}
            </button>
          )}
        </div>
      </div>

      {phase === "select" && (
        <>
          <div className="quiz-hero card">
            <div className="quiz-hero-stage">
              <span className="quiz-hero-halo" aria-hidden="true" />
              <GameIcon variant={game.character} size={104} />
              <span className="quiz-hero-character">
                <GameCharacter variant={game.character} mood="happy" size={72} />
              </span>
            </div>
            <div className="quiz-hero-copy">
              <span className="quiz-hero-kicker">
                <Sparkles size={13} /> {t("How to play")}
              </span>
              <h2>{t(game.title.en, game.title.my)}</h2>
              <p>{t(game.description.en, game.description.my)}</p>
              <div className="quiz-hero-stats">
                <span>
                  <Star size={14} /> {totalStars}/{game.levels.length * 3} {t("Stars")}
                </span>
                <span>
                  <Trophy size={14} /> {game.levels.length} {t("Levels")}
                </span>
              </div>
            </div>
          </div>

          <div className="quiz-level-map">
            {game.levels.map((item, levelIndex) => {
              const stars = starMap[item.id] || 0;
              const unlocked =
                levelIndex === 0 ||
                stars > 0 ||
                (starMap[game.levels[levelIndex - 1].id] || 0) > 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`quiz-level-card ${unlocked ? "" : "is-locked"} ${stars ? "is-cleared" : ""}`}
                  onClick={() => unlocked && startLevel(item)}
                  disabled={!unlocked}
                  aria-label={`${t(item.title.en, item.title.my)}${unlocked ? "" : ` · ${t("Locked")}`}`}
                >
                  <span className="quiz-level-badge">
                    {unlocked ? (
                      <GameCharacter variant={game.character} mood={stars ? "happy" : "idle"} size={46} />
                    ) : (
                      <Lock size={18} />
                    )}
                  </span>
                  <span className="quiz-level-copy">
                    <strong>
                      {t("Level")} {item.index + 1}
                      <span className={`quiz-difficulty quiz-difficulty-${item.difficulty}`}>
                        {t(LEVEL_DIFFICULTY_TEXT[item.difficulty].en, LEVEL_DIFFICULTY_TEXT[item.difficulty].my)}
                      </span>
                      <span className="quiz-points-hint">+{DIFFICULTY_POINTS[item.difficulty]} {t("points")}</span>
                    </strong>
                    <span>{t(item.title.en, item.title.my)}</span>
                    <small>{t(item.subtitle.en, item.subtitle.my)}</small>
                  </span>
                  <span className="quiz-level-stars" aria-label={`${stars} ${t("Stars")}`}>
                    {[0, 1, 2].map((star) => (
                      <Star key={star} size={14} className={star < stars ? "filled" : ""} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {phase === "playing" && level && question && (
        <div className="quiz-play card">
          <BurstOverlay trigger={burst} colors={colors} />
          <div className="quiz-play-head">
            <div className="quiz-play-meta">
              <span className="quiz-play-level">
                {t("Level")} {level.index + 1} · {t(level.title.en, level.title.my)}
                <span className={`quiz-difficulty quiz-difficulty-${level.difficulty}`}>
                  {t(LEVEL_DIFFICULTY_TEXT[level.difficulty].en, LEVEL_DIFFICULTY_TEXT[level.difficulty].my)}
                </span>
              </span>
              <span className="quiz-play-step">
                {question.kind === "match" ? `${matchedCount}/${question.pairs.length}` : `${Math.min(index + 1, level.questions.length)} / ${level.questions.length}`}
              </span>
            </div>
            <div className="quiz-play-score">
              {combo >= 2 && (
                <span className="quiz-combo" key={combo}>
                  <Flame size={15} /> ×{Math.min(combo, 6)}
                </span>
              )}
              <span className="quiz-score-chip">
                <Star size={14} /> {score}
              </span>
            </div>
          </div>

          <div className="quiz-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <i style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>

          <div className="quiz-stage">
            <div className="quiz-character-row">
              <span className={`quiz-speech ${answered ? (wasCorrect ? "is-happy" : "is-sorry") : ""}`}>
                {answered ? (wasCorrect ? t("Correct!") : t("Incorrect")) : t("Ready?")}
              </span>
              <GameCharacter variant={game.character} mood={mood} size={92} />
            </div>

            {question.kind === "choice" && (
              <ChoiceRound question={question} answered={answered} picked={picked} onPick={chooseOption} t={t} />
            )}

            {question.kind === "sort" && (
              <SortRound question={question} answered={answered} picked={picked} onPick={chooseStream} t={t} />
            )}

            {question.kind === "match" && (
              <MatchBoard
                key={question.id}
                question={question}
                onPair={handleMatchPair}
                onComplete={handleMatchComplete}
                t={t}
              />
            )}

            <div className="quiz-play-footer">
              {answered && question.kind !== "match" && (
                <div className={`quiz-feedback ${wasCorrect ? "is-correct" : "is-wrong"}`} role="status">
                  <span className="quiz-feedback-icon">{wasCorrect ? <Check size={16} /> : <X size={16} />}</span>
                  <div>
                    <strong>{wasCorrect ? t("Correct!") : t("Incorrect")}</strong>
                    {question.kind === "choice" && question.why && (
                      <p>{t(question.why.en, question.why.my)}</p>
                    )}
                    {!wasCorrect && question.kind === "choice" && (
                      <p>
                        {t("Correct answer")}: {t(question.options.find((option) => option.id === question.answerOptionId)?.label.en || "", question.options.find((option) => option.id === question.answerOptionId)?.label.my)}
                      </p>
                    )}
                    {!wasCorrect && question.kind === "sort" && (
                      <p>
                        {t("Correct answer")}: {t(streamLabel(question.answerStreamId).en, streamLabel(question.answerStreamId).my)}
                      </p>
                    )}
                  </div>
                </div>
              )}
              <button className="app-button quiz-next" onClick={next} disabled={!answered}>
                {isLast ? t("Finish") : t("Next")} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === "result" && (
        <div className="quiz-result card">
          <BurstOverlay trigger={burst} colors={colors} big />
          <div className="quiz-result-glow" aria-hidden="true" />
          <span className="quiz-result-emblem">
            <Trophy size={26} />
          </span>
          <div className="quiz-character">
            <GameCharacter variant={game.character} mood="celebrate" size={118} />
          </div>
          <div className="quiz-stars" aria-label={t("Stars")}>
            {[0, 1, 2].map((star) => (
              <Star
                key={star}
                size={34}
                className={star < (best?.stars ?? 0) ? "quiz-star filled" : "quiz-star"}
                style={star < (best?.stars ?? 0) ? { animationDelay: `${star * 140}ms` } : undefined}
              />
            ))}
          </div>
          <h2>{t(resultStars > 0 ? "Level passed" : "Quiz complete!")}</h2>
          <p className="quiz-score">
            {t("You scored")} <strong>{score}</strong> {t("out of")} <strong>{maxScore}</strong>
          </p>
          <p className="quiz-score-sub">
            {t("Best score")}: {best?.score ?? score} · {t("Final score")}: {score}
          </p>
          {rewardPending && <span className="quiz-reward is-pending">{t("Processing…")}</span>}
          {rewardPoints !== null && rewardAwarded && (
            <div className="quiz-reward" role="status">
              <Coins size={17} /> +{rewardPoints.toLocaleString()} {t("points")}
              <small>{t("Game reward")} · {t("History")}</small>
            </div>
          )}
          {rewardPoints !== null && !rewardAwarded && !rewardPending && (
            <div className="quiz-reward is-claimed" role="status">
              <Coins size={17} /> {t("Reward already earned")}
              <small>{t("This level’s points were already added.")}</small>
            </div>
          )}
          <div className="form-actions quiz-result-actions">
            {nextLevel && (
              <button className="app-button" onClick={() => startLevel(nextLevel)}>
                <ArrowRight size={15} /> {t("Next level")}
              </button>
            )}
            <button className={`app-button ${nextLevel ? "secondary" : ""}`} onClick={() => level && startLevel(level)}>
              <RotateCcw size={15} /> {t("Play again")}
            </button>
            <button className="app-button secondary" onClick={() => setPhase("select")}>
              <ArrowLeft size={15} /> {t("Back to levels")}
            </button>
          </div>
        </div>
      )}

      <RewardCelebration
        open={celebration}
        points={rewardPoints ?? 0}
        onClose={closeCelebration}
      />
    </div>
  );
}

function ChoiceRound({
  question,
  answered,
  picked,
  onPick,
  t,
}: {
  question: ChoiceQuestion;
  answered: boolean;
  picked: string | null;
  onPick: (id: string) => void;
  t: (text: string, myanmarOverride?: string) => string;
}) {
  return (
    <>
      <h2 className="quiz-prompt">
        <ItemIcon kind={itemIconKind(question.prompt.en)} size={34} className="quiz-prompt-icon" />
        {t(question.prompt.en, question.prompt.my)}
      </h2>
      <div className="quiz-options">
        {question.options.map((option, optionIndex) => {
          const isAnswer = option.id === question.answerOptionId;
          const isPicked = option.id === picked;
          const state = !answered ? "idle" : isAnswer ? "correct" : isPicked ? "wrong" : "idle";
          return (
            <button
              key={option.id}
              type="button"
              className={`quiz-option ${state}`}
              disabled={answered}
              onClick={() => onPick(option.id)}
            >
              <span className="quiz-option-letter">
                {itemIconKind(option.label.en) !== "leaf" ? (
                  <ItemIcon kind={itemIconKind(option.label.en)} size={28} />
                ) : (
                  String.fromCharCode(65 + optionIndex)
                )}
              </span>
              <span className="quiz-option-label">{t(option.label.en, option.label.my)}</span>
              {answered && isAnswer && <Check size={17} />}
              {answered && isPicked && !isAnswer && <X size={17} />}
            </button>
          );
        })}
      </div>
    </>
  );
}

function SortRound({
  question,
  answered,
  picked,
  onPick,
  t,
}: {
  question: SortQuestion;
  answered: boolean;
  picked: string | null;
  onPick: (id: string) => void;
  t: (text: string, myanmarOverride?: string) => string;
}) {
  return (
    <>
      <h2 className="quiz-prompt">
        <ItemIcon kind={itemIconKind(question.item.en)} size={34} className="quiz-prompt-icon" />
        {t(question.prompt.en, question.prompt.my)}
      </h2>
      <div
        className="quiz-sort-item"
        draggable={!answered}
        onDragStart={(event) => {
          event.dataTransfer.setData("text/plain", question.id);
          event.dataTransfer.effectAllowed = "move";
        }}
      >
        <span className="quiz-sort-item-dot" aria-hidden="true" />
        <ItemIcon kind={itemIconKind(question.item.en)} size={46} className="quiz-sort-item-icon" />
        <span>{t(question.item.en, question.item.my)}</span>
      </div>
      <div className="quiz-bins">
        {question.streams.map((stream) => {
          const meta = STREAM_META[stream.id];
          const Icon = meta?.icon || Recycle;
          const isAnswer = stream.id === question.answerStreamId;
          const isPicked = stream.id === picked;
          const state = !answered ? "idle" : isAnswer ? "correct" : isPicked ? "wrong" : "idle";
          return (
            <button
              key={stream.id}
              type="button"
              className={`quiz-bin quiz-bin-${meta?.tone || "recycle"} ${state}`}
              disabled={answered}
              onClick={() => onPick(stream.id)}
              onDragOver={(event) => {
                if (!answered) event.preventDefault();
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (!answered) onPick(stream.id);
              }}
            >
              <span className="quiz-bin-lid" aria-hidden="true" />
              <span className="quiz-bin-icon">
                <Icon size={18} />
              </span>
              <span className="quiz-bin-label">{t(stream.label.en, stream.label.my)}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
