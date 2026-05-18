"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { UploadZone } from "./upload-zone";
import { FlashcardDeck } from "./flashcard-deck";
import { StudyMode } from "./study-mode";
import { Sparkles, Upload, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

type AppState = "upload" | "deck" | "study";

interface Flashcard {
  front: string;
  back: string;
}

export function CardFlowApp() {
  const [appState, setAppState] = useState<AppState>("upload");
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

  const handleFlashcardsGenerated = (cards: Flashcard[]) => {
    setFlashcards(cards);
    setAppState("deck");
  };

  const handleStartStudy = () => {
    setAppState("study");
  };

  const handleCloseStudy = () => {
    setAppState("deck");
  };

  const handleNewUpload = () => {
    setFlashcards([]);
    setAppState("upload");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: 15 }}
                className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20"
              >
                <Sparkles className="w-5 h-5 text-primary" />
              </motion.div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">
                  CardFlow
                </h1>
                <p className="text-xs text-muted-foreground">
                  AI-Powered Flashcards
                </p>
              </div>
            </div>

            {appState !== "upload" && (
              <motion.button
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={handleNewUpload}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-xl",
                  "bg-muted/50 border border-border/50",
                  "text-sm font-medium text-muted-foreground",
                  "hover:text-foreground hover:border-border",
                  "transition-colors"
                )}
              >
                <Upload className="w-4 h-4" />
                New Upload
              </motion.button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {appState === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-6 py-16"
            >
              <div className="text-center mb-12">
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-4xl font-bold text-foreground mb-4"
                >
                  Transform your notes into
                  <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    {" "}
                    knowledge
                  </span>
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg text-muted-foreground max-w-xl mx-auto"
                >
                  Upload your PDF and let Claude AI extract key concepts into
                  beautiful, interactive flashcards.
                </motion.p>
              </div>

              <UploadZone onFlashcardsGenerated={handleFlashcardsGenerated} />

              {/* Features */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-3xl mx-auto"
              >
                {[
                  {
                    title: "AI-Powered",
                    description:
                      "Claude analyzes your content and extracts key concepts",
                  },
                  {
                    title: "Study Mode",
                    description:
                      "Track your progress with spaced repetition ratings",
                  },
                  {
                    title: "Beautiful Design",
                    description:
                      "Modern, distraction-free interface for focused learning",
                  },
                ].map((feature, index) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="text-center p-6 rounded-xl bg-card/30 border border-border/30"
                  >
                    <h3 className="font-medium text-foreground mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          )}

          {appState === "deck" && (
            <motion.div
              key="deck"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-6 py-8"
            >
              <button
                onClick={handleNewUpload}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Upload
              </button>

              <FlashcardDeck
                flashcards={flashcards}
                onStartStudy={handleStartStudy}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Study Mode Overlay */}
        <AnimatePresence>
          {appState === "study" && (
            <StudyMode flashcards={flashcards} onClose={handleCloseStudy} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
