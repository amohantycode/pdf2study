"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlashcardProps {
  front: string;
  back: string;
  index: number;
  isActive?: boolean;
}

export function Flashcard({
  front,
  back,
  index,
  isActive = true,
}: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="perspective-1000"
    >
      <motion.div
        className={cn(
          "relative w-full aspect-[3/2] cursor-pointer",
          "transform-style-3d transition-transform duration-500",
          !isActive && "pointer-events-none opacity-50"
        )}
        onClick={() => setIsFlipped(!isFlipped)}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Front of card */}
        <div
          className={cn(
            "absolute inset-0 rounded-xl p-6",
            "bg-gradient-to-br from-card via-card to-card/80",
            "border border-border/50",
            "flex flex-col justify-between",
            "backface-hidden"
          )}
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-muted-foreground px-2 py-1 rounded-full bg-muted/50">
              Question
            </span>
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.3 }}
            >
              <RotateCcw className="w-4 h-4 text-muted-foreground" />
            </motion.div>
          </div>
          <p className="text-lg font-medium text-foreground leading-relaxed">
            {front}
          </p>
          <p className="text-xs text-muted-foreground">Click to flip</p>
        </div>

        {/* Back of card */}
        <div
          className={cn(
            "absolute inset-0 rounded-xl p-6",
            "bg-gradient-to-br from-primary/5 via-card to-accent/5",
            "border border-primary/20",
            "flex flex-col justify-between",
            "backface-hidden"
          )}
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-primary px-2 py-1 rounded-full bg-primary/10">
              Answer
            </span>
            <motion.div
              whileHover={{ rotate: -180 }}
              transition={{ duration: 0.3 }}
            >
              <RotateCcw className="w-4 h-4 text-primary" />
            </motion.div>
          </div>
          <p className="text-base text-foreground leading-relaxed">{back}</p>
          <p className="text-xs text-muted-foreground">Click to flip back</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
