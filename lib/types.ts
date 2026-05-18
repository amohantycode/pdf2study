// CardFlow Flashcard Types

export interface Flashcard {
  id: string
  front: string
  back: string
  confidence?: "low" | "medium" | "high"
  lastReviewed?: Date
}

export interface FlashcardDeck {
  id: string
  name: string
  description?: string
  cards: Flashcard[]
  createdAt: Date
  updatedAt: Date
  sourceFileName?: string
}

export interface UploadState {
  status: "idle" | "uploading" | "processing" | "complete" | "error"
  progress?: number
  message?: string
}

export interface StudySession {
  deckId: string
  currentIndex: number
  correctCount: number
  incorrectCount: number
  startedAt: Date
}
