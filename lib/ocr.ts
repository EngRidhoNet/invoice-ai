"use client";

import { createWorker, Worker } from "tesseract.js";
import { OCRProgress } from "./types";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB limit

let worker: Worker | null = null;

/**
 * Initialize or get the Tesseract worker
 * Using singleton pattern to reuse worker across operations
 */
async function getWorker(): Promise<Worker> {
    if (!worker) {
        worker = await createWorker("eng", 1, {
            logger: () => { }, // Suppress internal logs
        });
    }
    return worker;
}

/**
 * Validate file before OCR processing
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
        return {
            valid: false,
            error: `File too large. Maximum size is 2MB. Your file is ${(file.size / 1024 / 1024).toFixed(1)}MB.`,
        };
    }

    // Check file type
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/bmp", "image/tiff"];
    if (!validTypes.includes(file.type)) {
        return {
            valid: false,
            error: "Invalid file type. Please upload an image (PNG, JPEG, WebP, BMP, or TIFF).",
        };
    }

    return { valid: true };
}

/**
 * Extract text from an image file using Tesseract.js
 * Runs entirely client-side via Web Worker
 */
export async function extractTextFromImage(
    file: File,
    onProgress?: (progress: OCRProgress) => void
): Promise<string> {
    // Validate file first
    const validation = validateFile(file);
    if (!validation.valid) {
        throw new Error(validation.error);
    }

    try {
        onProgress?.({ status: "Initializing OCR engine...", progress: 0 });

        const tesseractWorker = await getWorker();

        onProgress?.({ status: "Processing image...", progress: 0.2 });

        // Create image URL from file
        const imageUrl = URL.createObjectURL(file);

        try {
            onProgress?.({ status: "Extracting text...", progress: 0.4 });

            const result = await tesseractWorker.recognize(imageUrl);

            onProgress?.({ status: "Finalizing...", progress: 0.9 });

            return result.data.text;
        } finally {
            // Clean up object URL
            URL.revokeObjectURL(imageUrl);
        }
    } catch (error) {
        const message = error instanceof Error ? error.message : "OCR processing failed";
        throw new Error(`Failed to extract text: ${message}`);
    }
}

/**
 * Terminate the worker when done (optional cleanup)
 */
export async function terminateOCR(): Promise<void> {
    if (worker) {
        await worker.terminate();
        worker = null;
    }
}
