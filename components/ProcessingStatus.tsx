"use client";

interface ProcessingStatusProps {
    stage: "uploading" | "ocr" | "processing";
    progress?: number;
    statusText?: string;
}

export default function ProcessingStatus({ stage, progress = 0, statusText }: ProcessingStatusProps) {
    const getStageInfo = () => {
        switch (stage) {
            case "uploading":
                return { label: "Uploading", icon: "upload" };
            case "ocr":
                return { label: "Reading Document", icon: "scan" };
            case "processing":
                return { label: "Processing", icon: "process" };
        }
    };

    const stageInfo = getStageInfo();

    return (
        <div className="processing-status">
            <div className="processing-spinner">
                <svg className="spinner-ring" viewBox="0 0 50 50">
                    <circle
                        className="spinner-track"
                        cx="25"
                        cy="25"
                        r="20"
                        fill="none"
                        strokeWidth="4"
                    />
                    <circle
                        className="spinner-progress"
                        cx="25"
                        cy="25"
                        r="20"
                        fill="none"
                        strokeWidth="4"
                        strokeDasharray={`${progress * 125.6} 125.6`}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="spinner-icon">
                    {stageInfo.icon === "upload" && (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    )}
                    {stageInfo.icon === "scan" && (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 7V5a2 2 0 0 1 2-2h2" />
                            <path d="M17 3h2a2 2 0 0 1 2 2v2" />
                            <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
                            <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
                            <line x1="7" y1="12" x2="17" y2="12" />
                        </svg>
                    )}
                    {stageInfo.icon === "process" && (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                        </svg>
                    )}
                </div>
            </div>

            <div className="processing-info">
                <p className="processing-label">{stageInfo.label}</p>
                {statusText && <p className="processing-detail">{statusText}</p>}
                {stage === "ocr" && (
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
                    </div>
                )}
            </div>
        </div>
    );
}
