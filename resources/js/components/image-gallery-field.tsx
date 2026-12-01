import {
    DragDropContext,
    Draggable,
    type DraggableProvided,
    type DraggableStateSnapshot,
    Droppable,
    type DropResult,
} from "@hello-pangea/dnd";
import { GripVertical, ImagePlus, Star, Trash2 } from "lucide-react";

export type GalleryItem =
    | {
          uid: string;
          kind: "existing";
          id: number;
          url: string;
          name: string;
      }
    | {
          uid: string;
          kind: "new";
          file: File;
          url: string;
          name: string;
      };

export interface ImageGalleryFieldProps {
    items: GalleryItem[];
    coverUid: string;
    onAddFiles: (files: FileList | null) => void;
    onReorder: (startIndex: number, endIndex: number) => void;
    onSelectCover: (uid: string) => void;
    onRemove: (uid: string) => void;
    error?: string;
    title?: string;
    dropzoneLabel?: string;
    droppableId?: string;
}

export function ImageGalleryField({
    items,
    coverUid,
    onAddFiles,
    onReorder,
    onSelectCover,
    onRemove,
    error,
    title = "Galería de Imágenes",
    dropzoneLabel = "Haz clic para subir imágenes",
    droppableId = "image-gallery",
}: ImageGalleryFieldProps) {
    const handleDragEnd = (result: DropResult) => {
        if (!result.destination) {
            return;
        }

        if (result.destination.index === result.source.index) {
            return;
        }

        onReorder(result.source.index, result.destination.index);
    };

    const renderGalleryRow = (
        item: GalleryItem,
        index: number,
        provided: DraggableProvided,
        snapshot: DraggableStateSnapshot,
    ) => {
        const isCover = coverUid === item.uid;

        return (
            <div
                ref={provided.innerRef}
                {...provided.draggableProps}
                style={provided.draggableProps.style}
                className={`flex items-center gap-3 rounded-xl border bg-white p-2.5 transition-shadow dark:bg-slate-800 ${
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
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200 cursor-grab active:cursor-grabbing"
                    title="Arrastrar para reordenar"
                >
                    <GripVertical className="size-4" />
                </button>

                {/* Position Number */}
                <span className="w-6 shrink-0 text-center text-[11px] font-extrabold tabular-nums text-slate-400">
                    #{index + 1}
                </span>

                {/* Thumbnail */}
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
                    <img src={item.url} alt={item.name} className="size-full object-cover" />
                </div>

                {/* Metadata */}
                <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                        {item.name}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                item.kind === "new"
                                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                                    : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                            }`}
                        >
                            {item.kind === "new" ? "Nueva" : "Guardada"}
                        </span>
                        {isCover && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                <Star className="size-2.5 fill-current" />
                                Portada Principal
                            </span>
                        )}
                    </div>
                </div>

                {/* Cover & Remove Actions */}
                <div className="flex shrink-0 items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onSelectCover(item.uid)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                            isCover
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                                : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
                        }`}
                    >
                        <Star className={`size-3 ${isCover ? "fill-current" : ""}`} />
                        <span className="hidden sm:inline">
                            {isCover ? "Portada" : "Usar portada"}
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onRemove(item.uid)}
                        title="Eliminar imagen"
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 cursor-pointer"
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
                <span className="text-[11px] text-slate-500">
                    JPG, PNG o WebP · Máx. 5 MB · Arrastra para ordenar
                </span>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-5 text-center transition-colors hover:border-[#0b1a30] hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-slate-500">
                <ImagePlus className="size-6 text-slate-400" />
                <span className="mt-2 text-xs font-bold text-slate-700 dark:text-slate-200">
                    {dropzoneLabel}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-400">
                    Puedes seleccionar múltiples fotografías y luego arrastrarlas para definir el
                    orden
                </span>
                <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                        onAddFiles(e.target.files);
                        e.target.value = "";
                    }}
                    className="hidden"
                />
            </label>

            {items.length > 0 && (
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                        <span>
                            Orden de galería ({items.length}{" "}
                            {items.length === 1 ? "imagen" : "imágenes"})
                        </span>
                        <span className="text-slate-400">
                            Arrastra desde el ícono ⋮⋮ para cambiar la posición
                        </span>
                    </div>

                    <DragDropContext onDragEnd={handleDragEnd}>
                        <Droppable
                            droppableId={droppableId}
                            direction="vertical"
                            renderClone={(provided, snapshot, rubric) => {
                                const clonedItem = items[rubric.source.index];
                                if (!clonedItem) {
                                    return null;
                                }

                                return renderGalleryRow(
                                    clonedItem,
                                    rubric.source.index,
                                    provided,
                                    snapshot,
                                );
                            }}
                        >
                            {(droppableProvided, droppableSnapshot) => (
                                <div
                                    ref={droppableProvided.innerRef}
                                    {...droppableProvided.droppableProps}
                                    className={`space-y-2 rounded-xl transition-colors ${
                                        droppableSnapshot.isDraggingOver
                                            ? "bg-blue-50/40 p-1.5 ring-1 ring-blue-200 dark:bg-blue-950/20 dark:ring-blue-900/50"
                                            : ""
                                    }`}
                                >
                                    {items.map((item, index) => (
                                        <Draggable
                                            key={item.uid}
                                            draggableId={item.uid}
                                            index={index}
                                        >
                                            {(draggableProvided, draggableSnapshot) =>
                                                renderGalleryRow(
                                                    item,
                                                    index,
                                                    draggableProvided,
                                                    draggableSnapshot,
                                                )
                                            }
                                        </Draggable>
                                    ))}
                                    {droppableProvided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>
                </div>
            )}

            {error && (
                <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">{error}</p>
            )}
        </section>
    );
}
