import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { GalleryItem } from "@/components/image-gallery-field";
import type { GalleryMediaType } from "@/types/real-estate";

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

export interface ExistingGallerySource {
    id: number;
    media_type?: GalleryMediaType;
    url: string;
    external_url?: string | null;
    thumbnail_url?: string | null;
    original_name: string | null;
    is_cover: boolean;
}

export interface GallerySubmissionPayload {
    images: File[];
    videos: File[];
    video_links: string[];
    video_thumbnails: Record<string, File>;
    deleted_image_ids: number[];
    existing_image_order: number[];
    image_order: string[];
    cover_selection: string;
}

export function useGalleryState() {
    const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
    const [coverUid, setCoverUid] = useState<string>("");
    const [deletedImageIds, setDeletedImageIds] = useState<number[]>([]);
    const nextFileUidRef = useRef(0);
    const activeObjectUrlsRef = useRef<string[]>([]);

    const revokeObjectUrls = useCallback((urls: string[]) => {
        for (const url of urls) {
            URL.revokeObjectURL(url);
        }
    }, []);

    useEffect(() => {
        return () => {
            revokeObjectUrls(activeObjectUrlsRef.current);
            activeObjectUrlsRef.current = [];
        };
    }, [revokeObjectUrls]);

    const resetGallery = useCallback(
        (existingImages: ExistingGallerySource[] = []) => {
            revokeObjectUrls(activeObjectUrlsRef.current);
            activeObjectUrlsRef.current = [];
            setDeletedImageIds([]);

            if (existingImages.length > 0) {
                const mapped: GalleryItem[] = existingImages.map((img) => ({
                    uid: `existing:${img.id}`,
                    kind: "existing",
                    id: img.id,
                    mediaType: img.media_type ?? "image",
                    url: img.url,
                    externalUrl: img.external_url ?? null,
                    thumbnailUrl: img.thumbnail_url ?? null,
                    name: img.original_name || `Elemento #${img.id}`,
                }));
                setGalleryItems(mapped);
                const cover =
                    existingImages.find((img) => img.is_cover) ??
                    existingImages.find(
                        (img) => (img.media_type ?? "image") === "image" || Boolean(img.thumbnail_url),
                    ) ??
                    existingImages[0];
                setCoverUid(cover ? `existing:${cover.id}` : "");
            } else {
                setGalleryItems([]);
                setCoverUid("");
            }
        },
        [revokeObjectUrls],
    );

    const handleAddFiles = useCallback(
        (fileList: FileList | null) => {
            if (!fileList || fileList.length === 0) {
                return;
            }

            const newItems: GalleryItem[] = Array.from(fileList).map((file) => {
                const uid = `upload:${nextFileUidRef.current++}`;
                const url = URL.createObjectURL(file);
                activeObjectUrlsRef.current.push(url);

                return {
                    uid,
                    kind: "new",
                    mediaType: "image",
                    file,
                    url,
                    name: file.name,
                };
            });

            setGalleryItems((prev) => {
                const next = [...prev, ...newItems];
                if (!coverUid && next[0]) {
                    setCoverUid(next[0].uid);
                }
                return next;
            });
        },
        [coverUid],
    );

    const handleAddVideoFiles = useCallback((fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) {
            return;
        }

        const accepted: GalleryItem[] = [];

        for (const file of Array.from(fileList)) {
            if (!file.type.startsWith("video/")) {
                toast.error(`"${file.name}" no es un formato de video válido.`);
                continue;
            }

            if (file.size > MAX_VIDEO_BYTES) {
                toast.error(`"${file.name}" supera el límite máximo de 100 MB.`);
                continue;
            }

            const uid = `video_upload_item:${nextFileUidRef.current++}`;
            const url = URL.createObjectURL(file);
            activeObjectUrlsRef.current.push(url);

            accepted.push({
                uid,
                kind: "new_video",
                mediaType: "video_upload",
                file,
                url,
                thumbnailUrl: null,
                name: file.name,
            });
        }

        if (accepted.length > 0) {
            setGalleryItems((prev) => [...prev, ...accepted]);
        }
    }, []);

    const handleAddVideoLink = useCallback((rawUrl: string): boolean => {
        const trimmed = rawUrl.trim();
        if (trimmed === "") {
            return false;
        }

        try {
            const parsed = new URL(trimmed);
            if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
                toast.error("El enlace del video debe iniciar con http:// o https://.");
                return false;
            }

            const uid = `video_link_item:${nextFileUidRef.current++}`;
            const hostLabel = parsed.hostname ? `Video (${parsed.hostname})` : "Video externo";

            setGalleryItems((prev) => [
                ...prev,
                {
                    uid,
                    kind: "new_video_link",
                    mediaType: "video_link",
                    url: trimmed,
                    externalUrl: trimmed,
                    thumbnailUrl: null,
                    name: hostLabel,
                },
            ]);

            return true;
        } catch {
            toast.error("Ingresa una URL válida para el video externo.");
            return false;
        }
    }, []);

    const handleSetVideoThumbnail = useCallback((uid: string, file: File) => {
        if (!file.type.startsWith("image/")) {
            toast.error("La miniatura debe ser una imagen válida (JPG, PNG o WebP).");
            return;
        }

        const thumbUrl = URL.createObjectURL(file);
        activeObjectUrlsRef.current.push(thumbUrl);

        setGalleryItems((prev) =>
            prev.map((item) => {
                if (item.uid !== uid) {
                    return item;
                }
                return {
                    ...item,
                    thumbnailFile: file,
                    thumbnailUrl: thumbUrl,
                };
            }),
        );
    }, []);

    const handleSelectCover = useCallback(
        (uid: string) => {
            const target = galleryItems.find((item) => item.uid === uid);
            if (!target) {
                return;
            }

            if (target.mediaType !== "image" && !target.thumbnailUrl) {
                toast.error(
                    "Para marcar un video como portada principal, primero debes asignarle una miniatura.",
                );
                return;
            }

            setCoverUid(uid);
        },
        [galleryItems],
    );

    const handleReorderGallery = useCallback((startIndex: number, endIndex: number) => {
        setGalleryItems((prev) => {
            const updated = [...prev];
            const [moved] = updated.splice(startIndex, 1);
            if (!moved) {
                return prev;
            }
            updated.splice(endIndex, 0, moved);
            return updated;
        });
    }, []);

    const handleRemoveGalleryItem = useCallback(
        (uid: string) => {
            const target = galleryItems.find((item) => item.uid === uid);
            if (!target) {
                return;
            }

            if (target.kind === "existing") {
                setDeletedImageIds((prev) =>
                    prev.includes(target.id) ? prev : [...prev, target.id],
                );
            } else if (target.kind === "new" || target.kind === "new_video") {
                URL.revokeObjectURL(target.url);
            }

            const remaining = galleryItems.filter((item) => item.uid !== uid);
            setGalleryItems(remaining);

            if (coverUid === uid) {
                const validCover =
                    remaining.find(
                        (item) => item.mediaType === "image" || Boolean(item.thumbnailUrl),
                    ) ?? remaining[0];
                setCoverUid(validCover?.uid ?? "");
            }
        },
        [galleryItems, coverUid],
    );

    const buildSubmissionPayload = useCallback((): GallerySubmissionPayload => {
        const newFiles: File[] = [];
        const newVideos: File[] = [];
        const newVideoLinks: string[] = [];
        const videoThumbnails: Record<string, File> = {};
        const existingOrder: number[] = [];
        const unifiedOrder: string[] = [];
        let resolvedCoverSelection = "";

        for (const item of galleryItems) {
            let token = "";

            if (item.kind === "existing") {
                existingOrder.push(item.id);
                token = `existing:${item.id}`;
            } else if (item.kind === "new") {
                const uploadIdx = newFiles.length;
                newFiles.push(item.file);
                token = `new:${uploadIdx}`;
            } else if (item.kind === "new_video") {
                const videoIdx = newVideos.length;
                newVideos.push(item.file);
                token = `video_upload:${videoIdx}`;
            } else {
                const linkIdx = newVideoLinks.length;
                newVideoLinks.push(item.url);
                token = `video_link:${linkIdx}`;
            }

            unifiedOrder.push(token);

            if (item.thumbnailFile) {
                videoThumbnails[token] = item.thumbnailFile;
            }

            if (coverUid === item.uid) {
                resolvedCoverSelection = token;
            }
        }

        return {
            images: newFiles,
            videos: newVideos,
            video_links: newVideoLinks,
            video_thumbnails: videoThumbnails,
            deleted_image_ids: deletedImageIds,
            existing_image_order: existingOrder,
            image_order: unifiedOrder,
            cover_selection: resolvedCoverSelection,
        };
    }, [galleryItems, deletedImageIds, coverUid]);

    return {
        galleryItems,
        coverUid,
        setCoverUid: handleSelectCover,
        resetGallery,
        handleAddFiles,
        handleAddVideoFiles,
        handleAddVideoLink,
        handleSetVideoThumbnail,
        handleReorderGallery,
        handleRemoveGalleryItem,
        buildSubmissionPayload,
    };
}
