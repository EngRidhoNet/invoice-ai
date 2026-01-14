"use client";

import { DemoSession } from "@/lib/types";

interface DemoBadgeProps {
    session: DemoSession;
}

export default function DemoBadge({ session }: DemoBadgeProps) {
    return (
        <div className="demo-badge">
            <div className="demo-badge-content">
                <span className="demo-label">Demo Mode</span>
                <span className="demo-counter">
                    {session.invoicesProcessed} / {session.maxInvoices}
                </span>
            </div>
            {session.isLimitReached && (
                <div className="demo-limit-message">
                    Demo limit reached. Refresh to continue.
                </div>
            )}
        </div>
    );
}
