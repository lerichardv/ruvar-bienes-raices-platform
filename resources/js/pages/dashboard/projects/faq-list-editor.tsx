import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { GripVertical, HelpCircle, Plus, Trash2 } from "lucide-react";
import React, { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ProjectFaqFormItem } from "./types";

interface FaqListEditorProps {
    faqs: ProjectFaqFormItem[];
    onChange: (nextFaqs: ProjectFaqFormItem[]) => void;
    errors?: Partial<Record<string, string>>;
}

export function FaqListEditor({ faqs, onChange, errors = {} }: FaqListEditorProps) {
    const droppableId = useId();

    const handleAddFaq = () => {
        onChange([
            ...faqs,
            {
                uid: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                question: "",
                answer: "",
            },
        ]);
    };

    const handleRemoveFaq = (index: number) => {
        onChange(faqs.filter((_, idx) => idx !== index));
    };

    const handleUpdateFaq = (index: number, field: "question" | "answer", value: string) => {
        onChange(
            faqs.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
        );
    };

    const handleDragEnd = (result: DropResult) => {
        if (!result.destination || result.destination.index === result.source.index) {
            return;
        }

        const reordered = Array.from(faqs);
        const [moved] = reordered.splice(result.source.index, 1);
        reordered.splice(result.destination.index, 0, moved);
        onChange(reordered);
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Agrega preguntas frecuentes del proyecto y arrastra desde el ícono para
                    ordenarlas.
                </p>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddFaq}
                    className="h-8 cursor-pointer rounded-xl border-slate-200 px-3 text-xs font-semibold dark:border-slate-700"
                >
                    <Plus className="mr-1.5 size-3.5" />
                    Agregar Pregunta
                </Button>
            </div>

            {faqs.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white/70 px-4 py-6 text-center dark:border-slate-700 dark:bg-slate-900/30">
                    <HelpCircle className="size-6 text-slate-400" />
                    <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                        Aún no hay preguntas frecuentes registradas.
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                        Haz clic en &ldquo;Agregar Pregunta&rdquo; para crear la primera.
                    </p>
                </div>
            ) : (
                <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId={droppableId}>
                        {(provided) => (
                            <div
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                className="space-y-3"
                            >
                                {faqs.map((faq, index) => {
                                    const questionError = errors[`faqs.${index}.question`];
                                    const answerError = errors[`faqs.${index}.answer`];

                                    return (
                                        <Draggable
                                            key={faq.uid}
                                            draggableId={faq.uid}
                                            index={index}
                                        >
                                            {(dragProvided, snapshot) => (
                                                <div
                                                    ref={dragProvided.innerRef}
                                                    {...dragProvided.draggableProps}
                                                    className={`rounded-xl border bg-white p-3.5 transition-shadow dark:bg-[#0d1627] ${
                                                        snapshot.isDragging
                                                            ? "border-sky-400 shadow-lg ring-2 ring-sky-400/20"
                                                            : "border-slate-200/90 dark:border-white/10"
                                                    }`}
                                                >
                                                    <div className="flex items-start gap-2.5">
                                                        {/* Drag Handle */}
                                                        <button
                                                            type="button"
                                                            {...dragProvided.dragHandleProps}
                                                            aria-label={`Reordenar pregunta ${index + 1}`}
                                                            title="Arrastra para reordenar"
                                                            className="mt-6 flex size-7 shrink-0 cursor-grab items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                        >
                                                            <GripVertical className="size-4" />
                                                        </button>

                                                        <div className="flex-1 space-y-2.5">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <Label
                                                                    htmlFor={`faq-question-${faq.uid}`}
                                                                    className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                                                                >
                                                                    Pregunta #{index + 1} *
                                                                </Label>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleRemoveFaq(index)
                                                                    }
                                                                    aria-label={`Eliminar pregunta ${index + 1}`}
                                                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                                                >
                                                                    <Trash2 className="size-3" />
                                                                    <span>Quitar</span>
                                                                </button>
                                                            </div>

                                                            <div className="space-y-1">
                                                                <Input
                                                                    id={`faq-question-${faq.uid}`}
                                                                    type="text"
                                                                    value={faq.question}
                                                                    onChange={(e) =>
                                                                        handleUpdateFaq(
                                                                            index,
                                                                            "question",
                                                                            e.target.value,
                                                                        )
                                                                    }
                                                                    placeholder="Ej. ¿Cuál es el plan de financiamiento disponible?"
                                                                    maxLength={255}
                                                                    aria-invalid={Boolean(
                                                                        questionError,
                                                                    )}
                                                                    className="rounded-xl border-slate-200 bg-white text-xs dark:border-slate-700 dark:bg-slate-800"
                                                                />
                                                                {questionError && (
                                                                    <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                                                        {questionError}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <div className="space-y-1">
                                                                <Label
                                                                    htmlFor={`faq-answer-${faq.uid}`}
                                                                    className="text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                                                                >
                                                                    Respuesta *
                                                                </Label>
                                                                <textarea
                                                                    id={`faq-answer-${faq.uid}`}
                                                                    rows={2}
                                                                    value={faq.answer}
                                                                    onChange={(e) =>
                                                                        handleUpdateFaq(
                                                                            index,
                                                                            "answer",
                                                                            e.target.value,
                                                                        )
                                                                    }
                                                                    placeholder="Escribe la respuesta detallada..."
                                                                    maxLength={5000}
                                                                    aria-invalid={Boolean(
                                                                        answerError,
                                                                    )}
                                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-slate-400 focus:outline-none aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:aria-invalid:ring-destructive/40"
                                                                />
                                                                {answerError && (
                                                                    <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                                                        {answerError}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </Draggable>
                                    );
                                })}
                                {provided.placeholder}
                            </div>
                        )}
                    </Droppable>
                </DragDropContext>
            )}

            {errors.faqs && (
                <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                    {errors.faqs}
                </p>
            )}
        </div>
    );
}
