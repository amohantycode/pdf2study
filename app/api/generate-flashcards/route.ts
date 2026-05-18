import { NextRequest, NextResponse } from "next/server";
import { generateObject } from "ai";
import { z } from "zod";

const pdf = require("pdf-parse");

const flashcardsSchema = z.object({
  flashcards: z.array(
    z.object({
      front: z.string().describe("The question or term"),
      back: z.string().describe("The answer or definition"),
    })
  ),
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "File must be a PDF" },
        { status: 400 }
      );
    }

    // Parse PDF
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const pdfData = await pdf(buffer);
    const extractedText = pdfData.text;

    if (!extractedText || extractedText.trim().length === 0) {
      return NextResponse.json(
        { error: "Could not extract text from PDF" },
        { status: 400 }
      );
    }

    // Truncate text if too long (Claude has context limits)
    const maxChars = 50000;
    const textToProcess =
      extractedText.length > maxChars
        ? extractedText.slice(0, maxChars)
        : extractedText;

    // Generate flashcards using Claude via AI SDK
    const { object } = await generateObject({
      model: "anthropic/claude-sonnet-4-20250514",
      schema: flashcardsSchema,
      prompt: `You are an expert educator and study material creator. Analyze the following text from a PDF document and extract the most important concepts, terms, and ideas. Create flashcards that will help a student learn and retain this material.

Guidelines:
- Create between 10-25 flashcards depending on content density
- Front side should be a clear, concise question or term
- Back side should be a comprehensive but succinct answer or definition
- Focus on key concepts, definitions, important facts, and relationships
- Avoid trivial or overly obvious information
- Make questions that test understanding, not just memorization
- Use clear, student-friendly language

Text to analyze:
${textToProcess}

Generate high-quality flashcards from this content.`,
    });

    return NextResponse.json({
      success: true,
      flashcards: object.flashcards,
      pageCount: pdfData.numpages,
      textLength: extractedText.length,
    });
  } catch (error) {
    console.error("Error processing PDF:", error);
    return NextResponse.json(
      { error: "Failed to process PDF and generate flashcards" },
      { status: 500 }
    );
  }
}
