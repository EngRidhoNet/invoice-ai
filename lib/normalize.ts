/**
 * Text Normalization Utilities
 * Clean and standardize OCR output for reliable parsing
 */

/**
 * Clean OCR artifacts and normalize whitespace
 */
export function cleanText(text: string): string {
    return text
        // Replace common OCR errors
        .replace(/[|]/g, "I") // Pipe often misread as I
        .replace(/[`'']/g, "'") // Normalize apostrophes
        .replace(/[""]/g, '"') // Normalize quotes
        // Remove excessive whitespace
        .replace(/\s+/g, " ")
        // Remove leading/trailing whitespace per line
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .join("\n")
        .trim();
}

/**
 * Currency Symbol to Code Mapping
 */
const CURRENCY_MAP: Record<string, string> = {
    $: "USD",
    "€": "EUR",
    "£": "GBP",
    "¥": "JPY",
    "₹": "INR",
    "₩": "KRW",
    "฿": "THB",
    "₫": "VND",
    Rp: "IDR",
    RM: "MYR",
    S$: "SGD",
    A$: "AUD",
    C$: "CAD",
    "CHF": "CHF",
    "kr": "SEK",
    "zł": "PLN",
    "R$": "BRL",
};

/**
 * Normalize currency to standard code
 */
export function normalizeCurrency(input: string): string {
    const trimmed = input.trim().toUpperCase();

    // Already a valid currency code
    if (/^[A-Z]{3}$/.test(trimmed)) {
        return trimmed;
    }

    // Check symbol map
    for (const [symbol, code] of Object.entries(CURRENCY_MAP)) {
        if (input.includes(symbol)) {
            return code;
        }
    }

    // Default to USD if no match
    return "USD";
}

/**
 * Detect currency from amount string
 */
export function detectCurrency(amountString: string): string {
    // Check for currency symbols
    for (const [symbol, code] of Object.entries(CURRENCY_MAP)) {
        if (amountString.includes(symbol)) {
            return code;
        }
    }

    // Check for currency codes in the string
    const codeMatch = amountString.match(/\b(USD|EUR|GBP|JPY|INR|IDR|SGD|AUD|CAD|CHF)\b/i);
    if (codeMatch) {
        return codeMatch[1].toUpperCase();
    }

    return "USD";
}

/**
 * Common date formats for parsing
 */
const DATE_PATTERNS: Array<{ pattern: RegExp; format: (m: RegExpMatchArray) => string }> = [
    // ISO format: 2024-01-15
    {
        pattern: /(\d{4})-(\d{1,2})-(\d{1,2})/,
        format: (m) => `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`,
    },
    // US format: 01/15/2024 or 01-15-2024
    {
        pattern: /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/,
        format: (m) => `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`,
    },
    // EU format: 15/01/2024 or 15-01-2024 (day > 12 indicates EU)
    {
        pattern: /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/,
        format: (m) => {
            const first = parseInt(m[1]);
            const second = parseInt(m[2]);
            // If first number > 12, it's day-first (EU format)
            if (first > 12) {
                return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
            }
            // Default to US format
            return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
        },
    },
    // Written: January 15, 2024 or Jan 15, 2024
    {
        pattern: /([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/,
        format: (m) => {
            const month = parseMonthName(m[1]);
            return `${m[3]}-${month.padStart(2, "0")}-${m[2].padStart(2, "0")}`;
        },
    },
    // Written: 15 January 2024 or 15 Jan 2024
    {
        pattern: /(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/,
        format: (m) => {
            const month = parseMonthName(m[2]);
            return `${m[3]}-${month.padStart(2, "0")}-${m[1].padStart(2, "0")}`;
        },
    },
];

const MONTH_NAMES: Record<string, string> = {
    january: "01", jan: "01",
    february: "02", feb: "02",
    march: "03", mar: "03",
    april: "04", apr: "04",
    may: "05",
    june: "06", jun: "06",
    july: "07", jul: "07",
    august: "08", aug: "08",
    september: "09", sep: "09", sept: "09",
    october: "10", oct: "10",
    november: "11", nov: "11",
    december: "12", dec: "12",
};

function parseMonthName(name: string): string {
    return MONTH_NAMES[name.toLowerCase()] || "01";
}

/**
 * Normalize date to ISO format (YYYY-MM-DD)
 */
export function normalizeDate(input: string): string | null {
    for (const { pattern, format } of DATE_PATTERNS) {
        const match = input.match(pattern);
        if (match) {
            try {
                const isoDate = format(match);
                // Validate the date
                const parsed = new Date(isoDate);
                if (!isNaN(parsed.getTime())) {
                    return isoDate;
                }
            } catch {
                continue;
            }
        }
    }
    return null;
}

/**
 * Extract numeric amount from string
 * Handles various formats: $1,234.56 / 1.234,56 € / 1234.56
 */
export function extractAmount(input: string): number | null {
    // Remove currency symbols and whitespace
    let cleaned = input.replace(/[^\d.,\-]/g, "");

    // Handle European format (1.234,56) - period as thousands, comma as decimal
    if (/\d{1,3}\.\d{3},\d{2}$/.test(cleaned)) {
        cleaned = cleaned.replace(/\./g, "").replace(",", ".");
    }
    // Handle standard format (1,234.56) - comma as thousands, period as decimal
    else if (/,/.test(cleaned)) {
        cleaned = cleaned.replace(/,/g, "");
    }

    const amount = parseFloat(cleaned);
    return isNaN(amount) ? null : amount;
}

/**
 * Format amount for display
 */
export function formatAmount(amount: number, currency: string): string {
    try {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
        }).format(amount);
    } catch {
        // Fallback if currency code is invalid
        return `${currency} ${amount.toFixed(2)}`;
    }
}
