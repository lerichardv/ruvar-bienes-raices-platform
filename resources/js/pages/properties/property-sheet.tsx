import { useForm } from "@inertiajs/react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { PropertyForm } from "./property-form";
import type { GalleryItem, PropertyFormData, PropertyItem } from "./types";

interface PropertySheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    property: PropertyItem | null;
}

function buildInitialData(property: PropertyItem | null): PropertyFormData {
    if (!property) {
        return {
            name: "",
            listing_type: "sale",
            price: "",
            currency: "USD",
            has_deal: false,
            deal_price: "",
            area_source_unit: "v2",
            area_v2: "",
            area_m2: "",
            construction_area_m2: "",
            bedrooms: 3,
            bathrooms: 2,
            floors: 1,
            garage_capacity: 2,
            amenities: [],
            rental_rules: [],
            is_active: true,
            images: [],
            deleted_image_ids: [],
            existing_image_order: [],
            image_order: [],
            cover_selection: "",
        };
    }

    const coverImage = property.images.find((img) => img.is_cover) ?? property.images[0] ?? null;

    return {
        name: property.name,
        listing_type: property.listing_type,
        price: String(property.price),
        currency: property.currency,
        has_deal: property.has_deal,
        deal_price: property.deal_price !== null ? String(property.deal_price) : "",
        area_source_unit: "v2",
        area_v2: String(property.area_v2),
        area_m2: String(property.area_m2),
        construction_area_m2:
            property.construction_area_m2 !== null ? String(property.construction_area_m2) : "",
        bedrooms: property.bedrooms,
        bathrooms: property.bathrooms,
        floors: property.floors,
        garage_capacity: property.garage_capacity,
        amenities: property.amenities ?? [],
        rental_rules: property.rental_rules ?? [],
        is_active: property.is_active,
        images: [],
        deleted_image_ids: [],
        existing_image_order: property.images.map((img) => img.id),
        image_order: property.images.map((img) => `existing:${img.id}`),
        cover_selection: coverImage ? `existing:${coverImage.id}` : "",
    };
}

export function PropertySheet({ isOpen, onOpenChange, property }: PropertySheetProps) {
    const isEditing = Boolean(property);
    const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
    const [coverUid, setCoverUid] = useState<string>("");
    const [deletedImageIds, setDeletedImageIds] = useState<number[]>([]);
    const nextFileUidRef = useRef(0);
    const activeObjectUrlsRef = useRef<string[]>([]);

    const { data, setData, post, transform, processing, errors, reset, clearErrors } =
        useForm<PropertyFormData>(buildInitialData(null));

    const revokeObjectUrls = (urls: string[]) => {
        for (const url of urls) {
            URL.revokeObjectURL(url);
        }
    };

    useEffect(() => {
        revokeObjectUrls(activeObjectUrlsRef.current);
        activeObjectUrlsRef.current = [];
        clearErrors();

        const initial = buildInitialData(property);
        setData(initial);
        setDeletedImageIds([]);

        if (property) {
            const existing: GalleryItem[] = property.images.map((img) => ({
                uid: `existing:${img.id}`,
                kind: "existing",
                id: img.id,
                url: img.url,
                name: img.original_name || `Imagen #${img.id}`,
            }));
            setGalleryItems(existing);
            const cover = property.images.find((img) => img.is_cover) ?? property.images[0] ?? null;
            setCoverUid(cover ? `existing:${cover.id}` : "");
        } else {
            setGalleryItems([]);
            setCoverUid("");
        }

        return () => {
            revokeObjectUrls(activeObjectUrlsRef.current);
            activeObjectUrlsRef.current = [];
        };
    }, [property, isOpen]);

    const handleAddFiles = (fileList: FileList | null) => {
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
    };

    const handleReorderGallery = (startIndex: number, endIndex: number) => {
        setGalleryItems((prev) => {
            const updated = [...prev];
            const [moved] = updated.splice(startIndex, 1);
            if (!moved) {
                return prev;
            }
            updated.splice(endIndex, 0, moved);
            return updated;
        });
    };

    const handleRemoveGalleryItem = (uid: string) => {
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
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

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

        transform((currentData) => ({
            ...currentData,
            ...(isEditing ? { _method: "put" } : {}),
            is_active: currentData.is_active ? "1" : "0",
            has_deal: currentData.has_deal ? "1" : "0",
            deal_price:
                currentData.has_deal && currentData.deal_price ? currentData.deal_price : null,
            construction_area_m2: currentData.construction_area_m2 || null,
            rental_rules: currentData.listing_type === "rent" ? currentData.rental_rules : [],
            images: newFiles,
            deleted_image_ids: deletedImageIds,
            existing_image_order: existingOrder,
            image_order: imageOrder,
            cover_selection: mappedCoverSelection,
        }));

        const targetUrl = isEditing && property ? `/propiedades/${property.id}` : "/propiedades";

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    isEditing
                        ? "Propiedad actualizada exitosamente."
                        : "Propiedad creada exitosamente.",
                );
                onOpenChange(false);
                reset();
            },
            onError: () => {
                toast.error("Revisa los campos del formulario antes de guardar.");
            },
        });
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="flex w-full flex-col justify-between overflow-y-auto bg-white p-6 sm:max-w-3xl sm:p-8 lg:max-w-4xl dark:bg-[#0d1627]"
            >
                <div className="space-y-6">
                    <SheetHeader className="border-b border-slate-100 pb-4 text-left dark:border-white/10">
                        <SheetTitle className="text-xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            {isEditing ? "Editar Propiedad" : "Nueva Propiedad"}
                        </SheetTitle>
                        <SheetDescription className="text-xs text-slate-500 dark:text-slate-400">
                            {isEditing
                                ? `Actualiza las especificaciones, precios, galería y amenidades de ${property?.name}.`
                                : "Registra una nueva propiedad en venta o alquiler dentro del catálogo de RUVAR."}
                        </SheetDescription>
                    </SheetHeader>

                    <PropertyForm
                        formId="property-sheet-form"
                        data={data}
                        setData={setData}
                        errors={errors as Partial<Record<string, string>>}
                        galleryItems={galleryItems}
                        coverUid={coverUid}
                        onAddFiles={handleAddFiles}
                        onReorderGallery={handleReorderGallery}
                        onSelectCover={setCoverUid}
                        onRemoveGalleryItem={handleRemoveGalleryItem}
                        onSubmit={handleSubmit}
                    />
                </div>

                <SheetFooter className="mt-6 flex flex-row justify-end gap-3 border-t border-slate-100 pt-5 dark:border-white/10">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="rounded-xl border-slate-200 px-4 py-2 text-xs hover:bg-slate-50 dark:border-slate-700 cursor-pointer"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form="property-sheet-form"
                        disabled={processing}
                        className="rounded-xl bg-[#0b1a30] px-6 py-2 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#15233c] cursor-pointer"
                    >
                        {processing && <Spinner className="mr-2" />}
                        {isEditing ? "Guardar Cambios" : "Crear Propiedad"}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
