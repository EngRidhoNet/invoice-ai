/**
 * Process Invoice API Route
 * Handles text normalization → extraction → business rules → canonical object creation
 */

import { NextRequest, NextResponse } from "next/server";
import { extractInvoiceFields } from "@/lib/extract";
import { buildCanonicalInvoice, toUIInvoice } from "@/lib/canonical";
import { ProcessingResult } from "@/lib/types";

export async function POST(request: NextRequest): Promise<NextResponse<ProcessingResult>> {
    const startTime = performance.now();

    try {
        const body = await request.json();
        const { text } = body;

        if (!text || typeof text !== "string") {
            return NextResponse.json(
                {
                    success: false,
                    canonical: null,
                    ui: null,
                    error: "No text provided for processing",
                },
                { status: 400 }
            );
        }

        if (text.trim().length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    canonical: null,
                    ui: null,
                    error: "Extracted text is empty. Please ensure the image contains readable text.",
                },
                { status: 400 }
            );
        }

        // Extract invoice fields from OCR text
        const extractedFields = extractInvoiceFields(text);

        // Calculate processing time
        const processingTimeMs = Math.round(performance.now() - startTime);

        // Build canonical invoice object
        const canonical = buildCanonicalInvoice(extractedFields, processingTimeMs);

        // Transform to UI-ready object
        const ui = toUIInvoice(canonical);

        return NextResponse.json({
            success: true,
            canonical,
            ui,
        });
    } catch (error) {
        console.error("Invoice processing error:", error);

        return NextResponse.json(
            {
                success: false,
                canonical: null,
                ui: null,
                error: error instanceof Error ? error.message : "Processing failed",
            },
            { status: 500 }
        );
    }
}
