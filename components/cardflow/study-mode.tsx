"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Check,
  XIcon,
  Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StudyModeProps {
  flashcards: Array<{ front: string; back: string }>;
  onClose: () => void;
}

type Rating = "again" | "hard" | "good" | "easy";

interface CardStats {
  [key: number]: Rating | undefined;
}

export function StudyMode({ flashcards, onClose }: StudyModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardStats, setCardStats] = useState<CardStats>({});
  const [direction, setDirection] = useState(0);

  const currentCard = flashcards[currentIndex];
  const progress = ((currentIndex + 1) / flashcards.length) * 100;

  const ratedCount = Object.keys(cardStats).length;
  const stats = {
    again: Object.values(cardStats).filter((r) => r === "again").length,
    hard: Object.values(cardStats).filter((r) => r === "hard").length,
    good: Object.values(cardStats).filter((r) => r === "good").length,
    easy: Object.values(cardStats).filter((r) => r === "easy").length,
  };

  const goToNext = useCallback(() => {
    if (currentIndex < flashcards.length - 1) {
      setDirection(1);
      setIsFlipped(false);
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, flashcards.length]);

  const goToPrevious = useCallback(() => {
    if (currentIndex > 0) {
      setDirection(-1);
      setIsFlipped(false);
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const rateCard = useCallback(
    (rating: Rating) => {
      setCardStats((prev) => ({ ...prev, [currentIndex]: rating }));
      goToNext();
    },
    [currentIndex, goToNext]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case " ":
        case "Enter":
          e.preventDefault();
          setIsFlipped((prev) => !prev);
          break;
        case "ArrowLeft":
          goToPrevious();
          break;
        case "ArrowRight":
          goToNext();
          break;
        case "1":
          if (isFlipped) rateCard("again");
          break;
        case "2":
          if (isFlipped) rateCard("hard");
          break;
        case "3":
          if (isFlipped) rateCard("good");
          break;
        case "4":
          if (isFlipped) rateCard("easy");
          break;
        case "Escape":
          onClose();
          break;
      }
    },
    [goToNext, goToPrevious, isFlipped, onClose, rateCard]
  );

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      rotateY: direction > 0 ? 15 : -15,
    }),
    center: {
      x: 0,
      opacity: 1,
      rotateY: 0,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
      rotateY: direction > 0 ? -15 : 15,
    }),
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background flex flex-col"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      autoFocus
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
          <div>
            <h2 className="font-semibold text-foreground">Study Mode</h2>
            <p className="text-sm text-muted-foreground">
              Card {currentIndex + 1} of {flashcards.length}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex-1 max-w-md mx-8">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-accent"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 text-sm">
          <span className="text-destructive">{stats.again}</span>
          <span className="text-orange-400">{stats.hard}</span>
          <span className="text-green-400">{stats.good}</span>
          <span className="text-accent">{stats.easy}</span>
        </div>
      </div>

      {/* Card Area */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 30 }}
              className="perspective-1000"
            >
              <motion.div
                className="relative w-full aspect-[4/3] cursor-pointer"
                onClick={() => setIsFlipped(!isFlipped)}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Front */}
                <div
                  className={cn(
                    "absolute inset-0 rounded-2xl p-8",
                    "bg-gradient-to-br from-card via-card to-card/80",
                    "border border-border/50",
                    "flex flex-col items-center justify-center text-center",
                    "shadow-2xl"
                  )}
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <span className="absolute top-6 left-6 text-xs font-medium text-muted-foreground px-3 py-1.5 rounded-full bg-muted/50">
                    Question
                  </span>
                  <p className="text-2xl font-medium text-foreground leading-relaxed max-w-lg">
                    {currentCard.front}
                  </p>
                  <p className="absolute bottom-6 text-sm text-muted-foreground">
                    Press Space or click to reveal answer
                  </p>
                </div>

                {/* Back */}
                <div
                  className={cn(
                    "absolute inset-0 rounded-2xl p-8",
                    "bg-gradient-to-br from-primary/5 via-card to-accent/5",
                    "border border-primary/20",
                    "flex flex-col items-center justify-center text-center",
                    "shadow-2xl shadow-primary/5"
                  )}
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <span className="absolute top-6 left-6 text-xs font-medium text-primary px-3 py-1.5 rounded-full bg-primary/10">
                    Answer
                  </span>
                  <p className="text-xl text-foreground leading-relaxed max-w-lg">
                    {currentCard.back}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="px-6 py-6 border-t border-border/50">
        <div className="flex items-center justify-center gap-4">
          {/* Navigation */}
          <button
            onClick={goToPrevious}
            disabled={currentIndex === 0}
            className={cn(
              "p-3 rounded-xl border transition-all",
              currentIndex === 0
                ? "opacity-30 cursor-not-allowed border-border/30"
                : "border-border/50 hover:border-border hover:bg-muted"
            )}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Rating buttons (shown when flipped) */}
          <AnimatePresence>
            {isFlipped && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex items-center gap-2"
              >
                <button
                  onClick={() => rateCard("again")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl",
                    "bg-destructive/10 border border-destructive/20",
                    "text-destructive hover:bg-destructive/20",
                    "transition-colors"
                  )}
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="text-sm font-medium">Again</span>
                  <span className="text-xs opacity-60">1</span>
                </button>

                <button
                  onClick={() => rateCard("hard")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl",
                    "bg-orange-500/10 border border-orange-500/20",
                    "text-orange-400 hover:bg-orange-500/20",
                    "transition-colors"
                  )}
                >
                  <XIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">Hard</span>
                  <span className="text-xs opacity-60">2</span>
                </button>

                <button
                  onClick={() => rateCard("good")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl",
                    "bg-green-500/10 border border-green-500/20",
                    "text-green-400 hover:bg-green-500/20",
                    "transition-colors"
                  )}
                >
                  <Minus className="w-4 h-4" />
                  <span className="text-sm font-medium">Good</span>
                  <span className="text-xs opacity-60">3</span>
                </button>

                <button
                  onClick={() => rateCard("easy")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl",
                    "bg-accent/10 border border-accent/20",
                    "text-accent hover:bg-accent/20",
                    "transition-colors"
                  )}
                >
                  <Check className="w-4 h-4" />
                  <span className="text-sm font-medium">Easy</span>
                  <span className="text-xs opacity-60">4</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={goToNext}
            disabled={currentIndex === flashcards.length - 1}
            className={cn(
              "p-3 rounded-xl border transition-all",
              currentIndex === flashcards.length - 1
                ? "opacity-30 cursor-not-allowed border-border/30"
                : "border-border/50 hover:border-border hover:bg-muted"
            )}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Keyboard hints */}
        <p className="text-center text-xs text-muted-foreground mt-4">
          Use arrow keys to navigate, Space to flip, 1-4 to rate, Esc to exit
        </p>
      </div>

      {/* Completion screen */}
      <AnimatePresence>
        {ratedCount === flashcards.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/95 backdrop-blur-xl flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.3 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center"
              >
                <Check className="w-10 h-10 text-white" />
              </motion.div>
              <h2 className="text-3xl font-bold text-foreground mb-2">
                Session Complete!
              </h2>
              <p className="text-muted-foreground mb-8">
                You reviewed all {flashcards.length} cards
              </p>

              <div className="flex items-center justify-center gap-6 mb-8">
                <div className="text-center">
                  <p className="text-2xl font-bold text-destructive">
                    {stats.again}
                  </p>
                  <p className="text-xs text-muted-foreground">Again</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-400">
                    {stats.hard}
                  </p>
                  <p className="text-xs text-muted-foreground">Hard</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-400">
                    {stats.good}
                  </p>
                  <p className="text-xs text-muted-foreground">Good</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-accent">{stats.easy}</p>
                  <p className="text-xs text-muted-foreground">Easy</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className={cn(
                  "px-8 py-3 rounded-xl font-medium",
                  "bg-gradient-to-r from-primary to-accent",
                  "text-white",
                  "shadow-lg shadow-primary/20",
                  "hover:shadow-xl hover:shadow-primary/30",
                  "transition-shadow duration-300"
                )}
              >
                Finish Session
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
