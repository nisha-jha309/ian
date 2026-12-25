import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { resolveMediaUrl } from "../api/adminApi";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

/**
 * Resolves a Page Management media URL while safely falling back to a local
 * bundled asset when the field is empty or still holds a seeded `/defaults/` path.
 */
export function resolveCmsMedia(value, fallback = "") {
    if (!value || typeof value !== "string") return fallback;
    const trimmed = value.trim();
    if (!trimmed || trimmed.startsWith("/defaults/")) return fallback;
    return resolveMediaUrl(trimmed) || fallback;
}

/**
 * Fetches live page management data once per page mount with cache-busting headers.
 * Never throws or blanks the page on API error — sections safely fall back to defaults.
 */
export function usePublicPage(pageKey) {
    const [page, setPage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!pageKey) return;
        let cancelled = false;
        setLoading(true);
        setError("");

        axios
            .get(`${API_BASE_URL}/public/pages/${encodeURIComponent(pageKey)}`, {
                headers: { "Cache-Control": "no-cache" },
            })
            .then(({ data }) => {
                if (cancelled) return;
                setPage(data?.data || null);
            })
            .catch((err) => {
                if (cancelled) return;
                setPage(null);
                setError(
                    err.response?.data?.message || "Failed to load page content."
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [pageKey]);

    const sectionsByKey = useMemo(() => {
        const map = {};
        if (Array.isArray(page?.sections)) {
            for (const section of page.sections) {
                if (section?.sectionKey) {
                    map[section.sectionKey] = section;
                }
            }
        }
        return map;
    }, [page]);

    return { page, sectionsByKey, loading, error };
}
