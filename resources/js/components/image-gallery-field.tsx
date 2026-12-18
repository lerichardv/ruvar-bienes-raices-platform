import {
    DragDropContext,
    Draggable,
    type DraggableProvided,
    type DraggableStateSnapshot,
    Droppable,
    type DropResult,
} from "@hello-pangea/dnd";
import {
    Camera,
    Film,
    GripVertical,
    ImagePlus,
    Link2,
    Play,
    Plus,
    Star,
    Trash2,
    Video,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { validateImageFileSize, validateVideoFileSize } from "@/lib/media-upload";
import type { GalleryMediaType } from "@/types/real-estate";

export type GalleryItem =
    | {
          uid: string;
          kind: "existing";
          id: number;
          mediaType: GalleryMediaType;
          url: string;
          externalUrl?: string | null;
          thumbnailUrl?: string | null;
          thumbnailFile?: File;
          name: string;
      }
    | {
          uid: string;
          kind: "new";
          mediaType: "image";
          file: File;
          url: string;
          thumbnailFile?: File;
          thumbnailUrl?: string | null;
          name: string;
      }
    | {
          uid: string;
          kind: "new_video";
          mediaType: "video_upload";
          file: File;
          url: string;
          thumbnailFile?: File;
          thumbnailUrl?: string | null;
          name: string;
      }
    | {
          uid: string;
          kind: "new_video_link";
          mediaType: "video_link";
          url: string;
          externalUrl: string;
          thumbnailFile?: File;
          thumbnailUrl?: string | null;
          name: string;
      };

export interface ImageGalleryFieldProps {
    items: GalleryItem[];
    coverUid: string;
    onAddFiles: (files: FileList | null) => void;
    onAddVideoFiles?: (files: FileList | null) => void;
    onAddVideoLink?: (url: string) => boolean;
    onSetVideoThumbnail?: (uid: string, file: File) => void;
    onReorder: (startIndex: number, endIndex: number) => void;
    onSelectCover: (uid: string) => void;
    onRemove: (uid: string) => void;
    error?: string;
    title?: string;
    dropzoneLabel?: string;
    droppableId?: string;
}

function captureFrameFromVideo(
    videoUrl: string,
    fileName: string,
    onCaptured: (file: File) => void,
): void {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = videoUrl;

    const cleanup = () => {
        video.removeAttribute("src");
        video.load();
    };

    video.addEventListener(
        "loadeddata",
        () => {
            const seekTime = video.duration > 1 ? 0.5 : 0;
            video.currentTime = seekTime;
        },
        { once: true },
    );

    video.addEventListener(
        "seeked",
        () => {
            try {
                const canvas = document.createElement("canvas");
                canvas.width = video.videoWidth || 1280;
                canvas.height = video.videoHeight || 720;
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    cleanup();
                    toast.error("No se pudo capturar el fotograma del video.");
                    return;
                }
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(
                    (blob) => {
                        cleanup();
                        if (!blob) {
                            toast.error("No se pudo generar la miniatura del video.");
                            return;
                        }
                        const safeBase = fileName.replace(/\.[^.]+$/, "") || "video-thumb";
                        const thumbFile = new File([blob], `${safeBase}-thumb.jpg`, {
                            type: "image/jpeg",
                        });
                        onCaptured(thumbFile);
                        toast.success("Miniatura capturada del video.");
                    },
                    "image/jpeg",
                    0.88,
                );
            } catch {
                cleanup();
                toast.error("No se pudo capturar la miniatura de este video.");
            }
        },
        { once: true },
    );

    video.addEventListener(
        "error",
        () => {
            cleanup();
            toast.error("No se pudo cargar el video para capturar la miniatura.");
        },
        { once: true },
    );
}

export function ImageGalleryField({
    items,
    coverUid,
    onAddFiles,
    onAddVideoFiles,
    onAddVideoLink,
    onSetVideoThumbnail,
    onReorder,
    onSelectCover,
    onRemove,
    error,
    title = "Galería de Imágenes y Videos",
    dropzoneLabel = "Haz clic para subir imágenes",
    droppableId = "image-gallery",
}: ImageGalleryFieldProps) {
    const [videoLinkInput, setVideoLinkInput] = useState("");

    const handleDragEnd = (result: DropResult) => {
        if (!result.destination) {
            return;
        }

        if (result.destination.index === result.source.index) {
            return;
        }

        onReorder(result.source.index, result.destination.index);
    };

    const handleAddLinkClick = () => {
        if (!onAddVideoLink) {
            return;
        }
        if (onAddVideoLink(videoLinkInput)) {
            setVideoLinkInput("");
        }
    };

    const renderGalleryRow = (
        item: GalleryItem,
        index: number,
        provided: DraggableProvided,
        snapshot: DraggableStateSnapshot,
    ) => {
        const isCover = coverUid === item.uid;
        const isVideo = item.mediaType !== "image";
        const hasThumbnail = Boolean(item.thumbnailUrl);
        const canBeCover = !isVideo || hasThumbnail;
        const previewImage = isVideo ? item.thumbnailUrl : item.url;

        return (
            <div
                ref={provided.innerRef}
                {...provided.draggableProps}
                style={provided.draggableProps.style}
                className={`flex flex-wrap items-center gap-3 rounded-xl border bg-white p-2.5 transition-shadow dark:bg-slate-800 ${
                    snapshot.isDragging
                        ? "border-[#0b1a30] shadow-xl ring-2 ring-[#0b1a30]/20 dark:border-blue-400"
                        : isCover
                          ? "border-amber-300 ring-1 ring-amber-300/60 dark:border-amber-600/60"
                          : "border-slate-200 dark:border-slate-700"
                }`}
            >
                {/* Drag Handle */}
                <button
                    type="button"
                    {...provided.dragHandleProps}
                    aria-label={`Reordenar ${item.name}`}
                    className="flex size-8 shrink-0 cursor-grab items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing dark:hover:bg-slate-700 dark:hover:text-slate-200"
                    title="Arrastrar para reordenar"
                >
                    <GripVertical className="size-4" />
                </button>

                {/* Position Number */}
                <span className="w-6 shrink-0 text-center text-[11px] font-extrabold tabular-nums text-slate-400">
                    #{index + 1}
                </span>

                {/* Thumbnail */}
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-900">
                    {previewImage ? (
                        <img
                            src={previewImage}
                            alt={item.name}
                            className="size-full object-cover"
                        />
                    ) : (
                        <div className="flex size-full items-center justify-center bg-slate-900 text-sky-400">
                            <Film className="size-5" />
                        </div>
                    )}
                    {isVideo && (
                        <span className="absolute bottom-1 right-1 flex size-4 items-center justify-center rounded-full bg-black/75 text-white">
                            <Play className="size-2.5 fill-current" />
                        </span>
                    )}
                </div>

                {/* Metadata + Video Thumbnail Actions */}
                <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {item.name}
                        </span>
                        {isVideo && (
                            <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                                {item.mediaType === "video_link" ? "Link Video" : "Video"}
                            </span>
                        )}
                        {isCover && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
                                Portada
                            </span>
                        )}
                        {item.kind !== "existing" && (
                            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                Nuevo
                            </span>
                        )}
                    </div>

                    {isVideo ? (
                        <div className="flex flex-wrap items-center gap-2">
                            {onSetVideoThumbnail && (
                                <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                    <ImagePlus className="size-3" />
                                    <span>{hasThumbnail ? "Cambiar Miniatura" : "Subir Miniatura"}</span>
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                onSetVideoThumbnail(item.uid, file);
                                            }
                                            e.target.value = "";
                                        }}
                                        className="hidden"
                                    />
                                </label>
                            )}

                            {item.mediaType === "video_upload" && onSetVideoThumbnail && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        captureFrameFromVideo(item.url, item.name, (file) =>
                                            onSetVideoThumbnail(item.uid, file),
                                        )
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                >
                                    <Camera className="size-3" />
                                    <span>Capturar del Video</span>
                                </button>
                            )}

                            {!hasThumbnail && (
                                <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                    Sin miniatura (requerida para ser portada)
                                </span>
                            )}
                        </div>
                    ) : (
                        <p className="text-[10px] text-slate-400">
                            {isCover
                                ? "Imagen principal en tarjetas y vista previa"
                                : "Arrastra para cambiar el orden"}
                        </p>
                    )}
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onSelectCover(item.uid)}
                        title={
                            !canBeCover
                                ? "Asigna una miniatura antes de marcar como portada"
                                : isCover
                                  ? "Portada principal"
                                  : "Marcar como portada"
                        }
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                            isCover
                                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                                : !canBeCover
                                  ? "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                                  : "bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-700 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-amber-950/40"
                        }`}
                    >
                        <Star
                            className={`size-3.5 ${isCover ? "fill-amber-400 text-amber-500" : ""}`}
                        />
                        <span className="hidden sm:inline">Portada</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onRemove(item.uid)}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                        title="Quitar elemento"
                    >
                        <Trash2 className="size-4" />
                    </button>
                </div>
            </div>
        );
    };

    return (
        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-white/10 dark:bg-slate-900/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <ImagePlus className="size-4 text-[#0b1a30] dark:text-blue-400" />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0b1a30] dark:text-white">
                        {title}
                    </h3>
                </div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {items.length} elemento{items.length === 1 ? "" : "s"} · Arrastra para
                    reordenar
                </span>
            </div>

            {/* Upload Dropzones: Images + Videos */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-4 py-5 text-center transition-colors hover:border-[#0b1a30] hover:bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-blue-400">
                    <ImagePlus className="mb-1.5 size-6 text-slate-400" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {dropzoneLabel}
                    </span>
                    <span className="mt-1 text-[10px] text-slate-400">
                        JPG, PNG o WebP (máx. 50 MB)
                    </span>
                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={(e) => {
                            const files = e.target.files;
                            if (files) {
                                const valid: File[] = [];
                                for (const file of Array.from(files)) {
                                    const error = validateImageFileSize(file);
                                    if (error) {
                                        toast.error(error);
                                    } else {
                                        valid.push(file);
                                    }
                                }
                                if (valid.length > 0) {
                                    const dt = new DataTransfer();
                                    for (const file of valid) {
                                        dt.items.add(file);
                                    }
                                    onAddFiles(dt.files);
                                }
                            }
                            e.target.value = "";
                        }}
                        className="hidden"
                    />
                </label>

                {onAddVideoFiles && (
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-4 py-5 text-center transition-colors hover:border-[#0b1a30] hover:bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-blue-400">
                        <Video className="mb-1.5 size-6 text-sky-500" />
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            Subir Videos (Opcional)
                        </span>
                        <span className="mt-1 text-[10px] text-slate-400">
                            Solo formatos de video · Máx. 100 MB
                        </span>
                        <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg"
                            multiple
                            onChange={(e) => {
                                const files = e.target.files;
                                if (files) {
                                    const valid: File[] = [];
                                    for (const file of Array.from(files)) {
                                        const error = validateVideoFileSize(file);
                                        if (error) {
                                            toast.error(error);
                                        } else {
                                            valid.push(file);
                                        }
                                    }
                                    if (valid.length > 0) {
                                        const dt = new DataTransfer();
                                        for (const file of valid) {
                                            dt.items.add(file);
                                        }
                                        onAddVideoFiles(dt.files);
                                    }
                                }
                                e.target.value = "";
                            }}
                            className="hidden"
                        />
                    </label>
                )}
            </div>

            {/* External Video Link Input */}
            {onAddVideoLink && (
                <div className="flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-white p-3 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800/70">
                    <div className="relative flex-1">
                        <Link2 className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                            type="url"
                            value={videoLinkInput}
                            onChange={(e) => setVideoLinkInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleAddLinkClick();
                                }
                            }}
                            placeholder="Pegar enlace de video (YouTube, Vimeo o cualquier plataforma)..."
                            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleAddLinkClick}
                        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#0b1a30] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#15233c] dark:bg-sky-500 dark:text-slate-950"
                    >
                        <Plus className="size-3.5" />
                        <span>Agregar Link</span>
                    </button>
                </div>
            )}

            {error && (
                <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{error}</p>
            )}

            {/* Draggable Gallery Items */}
            {items.length > 0 && (
                <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId={droppableId}>
                        {(provided) => (
                            <div
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                className="space-y-2.5"
                            >
                                {items.map((item, index) => (
                                    <Draggable
                                        key={item.uid}
                                        draggableId={item.uid}
                                        index={index}
                                    >
                                        {(dragProvided, snapshot) =>
                                            renderGalleryRow(item, index, dragProvided, snapshot)
                                        }
                                    </Draggable>
                                ))}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </DragDropContext>
            )}
        </section>
    );
}
