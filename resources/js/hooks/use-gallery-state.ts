import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryItem } from "@/components/image-gallery-field";

export interface ExistingGallerySource {
    id: number;
    url: string;
    original_name: string | null;
    is_cover: boolean;
}

export interface GallerySubmissionPayload {
    images: File[];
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
                    url: img.url,
                    name: img.original_name || `Imagen #${img.id}`,
                }));
                setGalleryItems(mapped);
                const cover = existingImages.find((img) => img.is_cover) ?? existingImages[0];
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

            if (target?.kind === "existing") {
                setDeletedImageIds((prev) => [...prev, target.id]);
            } else if (target?.kind === "new") {
                URL.revokeObjectURL(target.url);
                activeObjectUrlsRef.current = activeObjectUrlsRef.current.filter(
                    (url) => url !== target.url,
                );
            }

            const remaining = galleryItems.filter((item) => item.uid !== uid);
            setGalleryItems(remaining);

            if (coverUid === uid) {
                setCoverUid(remaining[0]?.uid ?? "");
            }
        },
        [galleryItems, coverUid],
    );

    const buildSubmissionPayload = useCallback((): GallerySubmissionPayload => {
        const newFiles: File[] = [];
        const imageOrder: string[] = [];
        const existingOrder: number[] = [];
        let mappedCoverSelection = "";

        for (const item of galleryItems) {
            let token: string;

            if (item.kind === "existing") {
                token = `existing:${item.id}`;
                existingOrder.push(item.id);
            } else {
                const uploadIndex = newFiles.length;
                newFiles.push(item.file);
                token = `new:${uploadIndex}`;
            }

            imageOrder.push(token);

            if (item.uid === coverUid) {
                mappedCoverSelection = token;
            }
        }

        return {
            images: newFiles,
            deleted_image_ids: deletedImageIds,
            existing_image_order: existingOrder,
            image_order: imageOrder,
            cover_selection: mappedCoverSelection,
        };
    }, [galleryItems, coverUid, deletedImageIds]);

    return {
        galleryItems,
        coverUid,
        setCoverUid,
        resetGallery,
        handleAddFiles,
        handleReorderGallery,
        handleRemoveGalleryItem,
        buildSubmissionPayload,
    };
}
