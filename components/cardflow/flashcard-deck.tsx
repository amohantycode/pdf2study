"use client";

import { Flashcard } from "./flashcard";
import { motion } from "framer-motion";
import { Layers, Grid3X3 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface FlashcardDeckProps {
  flashcards: Array<{ front: string; back: string }>;
  onStartStudy: () => void;
}

export function FlashcardDeck({ flashcards, onStartStudy }: FlashcardDeckProps) {
  const [viewMode, setViewMode] = useState<"grid" | "stack">("grid");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">
            Your Flashcards
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {flashcards.length} cards generated
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted/50 border border-border/50">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "p-2 rounded-md transition-colors",
                viewMode === "grid"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("stack")}
              className={cn(
                "p-2 rounded-md transition-colors",
                viewMode === "stack"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Layers className="w-4 h-4" />
            </button>
          </div>

          {/* Study button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onStartStudy}
            className={cn(
              "px-6 py-2.5 rounded-xl font-medium",
              "bg-gradient-to-r from-primary to-primary/80",
              "text-primary-foreground",
              "shadow-lg shadow-primary/20",
              "hover:shadow-xl hover:shadow-primary/30",
              "transition-shadow duration-300"
            )}
          >
            Start Study Mode
          </motion.button>
        </div>
      </div>

      {/* Cards */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {flashcards.map((card, index) => (
            <Flashcard
              key={index}
              front={card.front}
              back={card.back}
              index={index}
            />
          ))}
        </div>
      ) : (
        <div className="flex justify-center">
          <div className="relative w-full max-w-md">
            {flashcards.slice(0, 5).map((card, index) => (
              <motion.div
                key={index}
                className="absolute w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{
                  opacity: 1 - index * 0.15,
                  y: index * 8,
                  scale: 1 - index * 0.03,
                  zIndex: flashcards.length - index,
                }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
              >
                <Flashcard
                  front={card.front}
                  back={card.back}
                  index={0}
                  isActive={index === 0}
                />
              </motion.div>
            ))}
            {/* Spacer for stacked view */}
            <div className="invisible">
              <Flashcard front="" back="" index={0} />
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
