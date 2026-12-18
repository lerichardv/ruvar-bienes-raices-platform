import { ArrowUpRight, Film, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { RuvarButton, RuvarSurface } from "@/components/public";
import { resolveVideoEmbed } from "@/lib/video-embed";
import type { GalleryMediaType } from "@/types/real-estate";

export interface GalleryStageItem {
    id: number;
    media_type?: GalleryMediaType;
    url: string;
    external_url?: string | null;
    thumbnail_url?: string | null;
    original_name: string | null;
    is_cover: boolean;
}

interface GalleryStageProps {
    items: GalleryStageItem[];
    entityName: string;
    emptyIcon: React.ReactNode;
    emptyLabel?: string;
    stageClassName?: string;
}

export function GalleryStage({
    items,
    entityName,
    emptyIcon,
    emptyLabel = "Sin imágenes registradas",
    stageClassName = "relative aspect-[16/9] w-full bg-[#070e1c] sm:max-h-[520px]",
}: GalleryStageProps) {
    const defaultItem = items.find((item) => item.is_cover) ?? items[0] ?? null;
    const [activeId, setActiveId] = useState<number | null>(defaultItem?.id ?? null);

    useEffect(() => {
        const nextDefault = items.find((item) => item.is_cover) ?? items[0] ?? null;
        setActiveId(nextDefault?.id ?? null);
    }, [items]);

    if (items.length === 0) {
        return (
            <RuvarSurface
                chamfer="16px"
                innerClassName="flex h-64 flex-col items-center justify-center text-slate-500"
            >
                {emptyIcon}
                <span className="mt-2 text-xs">{emptyLabel}</span>
            </RuvarSurface>
        );
    }

    const activeItem = items.find((item) => item.id === activeId) ?? items[0];
    const mediaType = activeItem.media_type ?? "image";

    const renderMainStage = () => {
        if (mediaType === "video_upload") {
            return (
                <video
                    key={activeItem.id}
                    controls
                    playsInline
                    poster={activeItem.thumbnail_url ?? undefined}
                    src={activeItem.url}
                    className="size-full bg-black object-contain"
                />
            );
        }

        if (mediaType === "video_link") {
            const resolved = resolveVideoEmbed(activeItem.external_url || activeItem.url);

            if (resolved.kind === "iframe") {
                return (
                    <iframe
                        key={activeItem.id}
                        src={resolved.embedUrl}
                        title={activeItem.original_name || entityName}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="size-full border-0 bg-black"
                    />
                );
            }

            if (resolved.kind === "video") {
                return (
                    <video
                        key={activeItem.id}
                        controls
                        playsInline
                        poster={activeItem.thumbnail_url ?? undefined}
                        src={resolved.src}
                        className="size-full bg-black object-contain"
                    />
                );
            }

            return (
                <div className="relative flex size-full flex-col items-center justify-center overflow-hidden bg-[#060b16] p-6 text-center">
                    {activeItem.thumbnail_url && (
                        <img
                            src={activeItem.thumbnail_url}
                            alt={activeItem.original_name || entityName}
                            className="absolute inset-0 size-full object-cover opacity-35 blur-[2px]"
                        />
                    )}
                    <div className="relative z-10 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-white/15 bg-[#060b16]/85 px-6 py-6 backdrop-blur-md">
                        <span className="flex size-12 items-center justify-center rounded-full bg-sky-400/20 text-sky-300">
                            <Play className="size-5 fill-current" />
                        </span>
                        <div>
                            <p className="text-sm font-bold text-white">
                                Video externo ({resolved.host})
                            </p>
                            <p className="mt-1 text-xs text-slate-300">
                                Haz clic para reproducir este video en su plataforma original.
                            </p>
                        </div>
                        <RuvarButton
                            href={resolved.href}
                            openInNewTab
                            variant="primary"
                            size="sm"
                        >
                            <span>Ver Video</span>
                            <ArrowUpRight className="size-3.5" />
                        </RuvarButton>
                    </div>
                </div>
            );
        }

        return (
            <img
                src={activeItem.url}
                alt={activeItem.original_name || entityName}
                fetchPriority="high"
                className="size-full object-cover"
            />
        );
    };

    return (
        <div className="space-y-3">
            <RuvarSurface chamfer="18px" innerClassName="overflow-hidden">
                <div className={stageClassName}>{renderMainStage()}</div>
            </RuvarSurface>

            {items.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-1">
                    {items.map((item) => {
                        const isSelected = activeItem.id === item.id;
                        const isVideo = (item.media_type ?? "image") !== "image";
                        const thumbSrc = isVideo ? item.thumbnail_url : item.url;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveId(item.id)}
                                style={
                                    {
                                        "--ruvar-chamfer": "8px",
                                    } as React.CSSProperties
                                }
                                className={`ruvar-chamfer shrink-0 cursor-pointer p-[1.5px] transition-all ${
                                    isSelected
                                        ? "bg-sky-400"
                                        : "bg-white/15 opacity-65 hover:opacity-100"
                                }`}
                            >
                                <span className="ruvar-chamfer-inner relative block size-20 overflow-hidden bg-[#070e1c] sm:h-20 sm:w-28">
                                    {thumbSrc ? (
                                        <img
                                            src={thumbSrc}
                                            alt={item.original_name || entityName}
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex size-full items-center justify-center bg-[#0a1324] text-sky-400">
                                            <Film className="size-6" />
                                        </span>
                                    )}
                                    {isVideo && (
                                        <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                                            <span className="flex size-7 items-center justify-center rounded-full bg-white/90 text-[#060b16] shadow">
                                                <Play className="size-3.5 fill-current pl-0.5" />
                                            </span>
                                        </span>
                                    )}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
