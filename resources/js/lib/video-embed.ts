export type ResolvedVideoSource =
    | { kind: "iframe"; embedUrl: string; provider: "youtube" | "vimeo" }
    | { kind: "video"; src: string }
    | { kind: "external"; href: string; host: string };

export function resolveVideoEmbed(rawUrl: string): ResolvedVideoSource {
    const trimmed = rawUrl.trim();

    try {
        const parsed = new URL(trimmed);
        const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

        // YouTube (watch, shorts, youtu.be, embed)
        if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be") {
            let videoId: string | null = null;

            if (host === "youtu.be") {
                videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
            } else if (parsed.pathname.startsWith("/shorts/")) {
                videoId = parsed.pathname.split("/")[2] ?? null;
            } else if (parsed.pathname.startsWith("/embed/")) {
                videoId = parsed.pathname.split("/")[2] ?? null;
            } else {
                videoId = parsed.searchParams.get("v");
            }

            if (videoId) {
                return {
                    kind: "iframe",
                    embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0`,
                    provider: "youtube",
                };
            }
        }

        // Vimeo
        if (host === "vimeo.com" || host === "player.vimeo.com") {
            const segments = parsed.pathname.split("/").filter(Boolean);
            const numericId = [...segments].reverse().find((seg) => /^\d+$/.test(seg));
            if (numericId) {
                return {
                    kind: "iframe",
                    embedUrl: `https://player.vimeo.com/video/${numericId}`,
                    provider: "vimeo",
                };
            }
        }

        // Direct video file URL
        if (/\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(parsed.pathname)) {
            return { kind: "video", src: trimmed };
        }

        return {
            kind: "external",
            href: trimmed,
            host: parsed.hostname,
        };
    } catch {
        return {
            kind: "external",
            href: trimmed,
            host: "enlace externo",
        };
    }
}
