"use client";

import { useState, useRef, useCallback } from "react";
import { validateFile } from "@/lib/ocr";

interface UploadFormProps {
    onFileSelected: (file: File) => void;
    isProcessing: boolean;
    disabled?: boolean;
}

export default function UploadForm({ onFileSelected, isProcessing, disabled }: UploadFormProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFile = useCallback((file: File) => {
        setError(null);
        const validation = validateFile(file);
        if (!validation.valid) {
            setError(validation.error || "Invalid file");
            return;
        }
        onFileSelected(file);
    }, [onFileSelected]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled && !isProcessing) {
            setIsDragging(true);
        }
    }, [disabled, isProcessing]);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (disabled || isProcessing) return;

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    }, [disabled, isProcessing, handleFile]);

    const handleClick = useCallback(() => {
        if (!disabled && !isProcessing) {
            fileInputRef.current?.click();
        }
    }, [disabled, isProcessing]);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
        // Reset input
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }, [handleFile]);

    const isDisabled = disabled || isProcessing;

    return (
        <div className="upload-form-container">
            <div
                className={`upload-zone ${isDragging ? "dragging" : ""} ${isDisabled ? "disabled" : ""}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleClick}
                role="button"
                tabIndex={isDisabled ? -1 : 0}
                aria-label="Upload invoice image"
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        handleClick();
                    }
                }}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp,image/bmp,image/tiff"
                    onChange={handleFileChange}
                    className="file-input"
                    disabled={isDisabled}
                />

                <div className="upload-icon">
                    <svg
                        width="48"
                        height="48"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                </div>

                <div className="upload-text">
                    <p className="upload-primary">
                        {isDragging ? "Drop your invoice here" : "Drop invoice image here"}
                    </p>
                    <p className="upload-secondary">
                        or click to browse · PNG, JPEG, WebP · Max 2MB
                    </p>
                </div>
            </div>

            {error && (
                <div className="upload-error" role="alert">
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{error}</span>
                </div>
            )}
        </div>
    );
}
