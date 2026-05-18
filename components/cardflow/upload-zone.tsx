"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, Loader2, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFlashcardsGenerated: (
    flashcards: Array<{ front: string; back: string }>
  ) => void;
}

type UploadState = "idle" | "dragging" | "uploading" | "processing" | "error";

export function UploadZone({ onFlashcardsGenerated }: UploadZoneProps) {
  const [state, setState] = useState<UploadState>("idle");
  const [fileName, setFileName] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [progress, setProgress] = useState(0);

  const handleFile = useCallback(
    async (file: File) => {
      if (file.type !== "application/pdf") {
        setError("Please upload a PDF file");
        setState("error");
        return;
      }

      setFileName(file.name);
      setState("uploading");
      setError("");

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 30) {
            clearInterval(progressInterval);
            return 30;
          }
          return prev + 5;
        });
      }, 100);

      try {
        const formData = new FormData();
        formData.append("file", file);

        setState("processing");
        clearInterval(progressInterval);

        // Simulate processing progress
        const processingInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 90) {
              clearInterval(processingInterval);
              return 90;
            }
            return prev + 2;
          });
        }, 200);

        const response = await fetch("/api/generate-flashcards", {
          method: "POST",
          body: formData,
        });

        clearInterval(processingInterval);

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to generate flashcards");
        }

        const data = await response.json();
        setProgress(100);

        setTimeout(() => {
          onFlashcardsGenerated(data.flashcards);
          setState("idle");
          setProgress(0);
        }, 500);
      } catch (err) {
        setState("error");
        setError(err instanceof Error ? err.message : "Something went wrong");
        setProgress(0);
      }
    },
    [onFlashcardsGenerated]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setState("idle");

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setState("dragging");
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setState("idle");
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const resetState = useCallback(() => {
    setState("idle");
    setError("");
    setFileName("");
    setProgress(0);
  }, []);

  const isProcessing = state === "uploading" || state === "processing";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto"
    >
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          "relative overflow-hidden rounded-2xl border transition-all duration-300",
          "bg-card/50 backdrop-blur-xl",
          state === "dragging"
            ? "border-primary/50 shadow-[0_0_30px_rgba(168,85,247,0.15)]"
            : "border-border/50 hover:border-border",
          isProcessing && "pointer-events-none"
        )}
      >
        {/* Ambient glow effect */}
        <div
          className={cn(
            "absolute inset-0 opacity-0 transition-opacity duration-500",
            state === "dragging" && "opacity-100"
          )}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        </div>

        <div className="relative p-12">
          <AnimatePresence mode="wait">
            {state === "error" ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-4 text-center"
              >
                <div className="p-4 rounded-full bg-destructive/10 border border-destructive/20">
                  <X className="w-8 h-8 text-destructive" />
                </div>
                <div>
                  <p className="text-lg font-medium text-foreground">{error}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Please try again with a valid PDF
                  </p>
                </div>
                <button
                  onClick={resetState}
                  className="mt-2 px-4 py-2 rounded-lg bg-card border border-border text-sm font-medium hover:bg-muted transition-colors"
                >
                  Try Again
                </button>
              </motion.div>
            ) : isProcessing ? (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-6"
              >
                <div className="relative">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="p-4 rounded-full bg-primary/10 border border-primary/20"
                  >
                    {state === "uploading" ? (
                      <Loader2 className="w-8 h-8 text-primary" />
                    ) : (
                      <Sparkles className="w-8 h-8 text-primary" />
                    )}
                  </motion.div>
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    animate={{
                      boxShadow: [
                        "0 0 20px rgba(168,85,247,0.2)",
                        "0 0 40px rgba(168,85,247,0.4)",
                        "0 0 20px rgba(168,85,247,0.2)",
                      ],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>

                <div className="text-center">
                  <p className="text-lg font-medium text-foreground">
                    {state === "uploading"
                      ? "Uploading PDF..."
                      : "Extracting concepts via Claude..."}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {fileName}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="w-full max-w-xs">
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-primary to-accent"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    {progress}% complete
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.label
                key="idle"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-4 cursor-pointer"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={cn(
                    "p-4 rounded-full transition-colors duration-300",
                    state === "dragging"
                      ? "bg-primary/20 border-primary/30"
                      : "bg-muted/50 border-border/50",
                    "border"
                  )}
                >
                  {state === "dragging" ? (
                    <FileText className="w-8 h-8 text-primary" />
                  ) : (
                    <Upload className="w-8 h-8 text-muted-foreground" />
                  )}
                </motion.div>

                <div className="text-center">
                  <p className="text-lg font-medium text-foreground">
                    {state === "dragging"
                      ? "Drop your PDF here"
                      : "Drop your PDF or click to upload"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Class notes, textbooks, study materials
                  </p>
                </div>

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileInput}
                  className="sr-only"
                />
              </motion.label>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
