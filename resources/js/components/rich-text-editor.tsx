import { Extension } from "@tiptap/core";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Bold,
    CaseLower,
    CaseSensitive,
    CaseUpper,
    Highlighter,
    ImagePlus,
    Italic,
    List,
    ListOrdered,
    Palette,
    Quote,
    Redo2,
    RemoveFormatting,
    Strikethrough,
    Underline as UnderlineIcon,
    Undo2,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { validateImageFileSize } from "@/lib/media-upload";
import { Spinner } from "@/components/ui/spinner";
import { getXsrfToken } from "@/lib/form-data";

declare module "@tiptap/core" {
    interface Commands<ReturnType> {
        fontSize: {
            setFontSize: (size: string) => ReturnType;
            unsetFontSize: () => ReturnType;
        };
        textTransform: {
            setTextTransform: (transform: "uppercase" | "lowercase" | "capitalize") => ReturnType;
            unsetTextTransform: () => ReturnType;
        };
    }
}

const FontSize = Extension.create({
    name: "fontSize",
    addOptions() {
        return { types: ["textStyle"] };
    },
    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    fontSize: {
                        default: null,
                        parseHTML: (element) => element.style.fontSize || null,
                        renderHTML: (attributes) => {
                            if (!attributes.fontSize) {
                                return {};
                            }
                            return { style: `font-size: ${attributes.fontSize}` };
                        },
                    },
                },
            },
        ];
    },
    addCommands() {
        return {
            setFontSize:
                (fontSize) =>
                ({ chain }) =>
                    chain().setMark("textStyle", { fontSize }).run(),
            unsetFontSize:
                () =>
                ({ chain }) =>
                    chain().setMark("textStyle", { fontSize: null }).removeEmptyTextStyle().run(),
        };
    },
});

const TextTransform = Extension.create({
    name: "textTransform",
    addOptions() {
        return { types: ["textStyle"] };
    },
    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    textTransform: {
                        default: null,
                        parseHTML: (element) => element.style.textTransform || null,
                        renderHTML: (attributes) => {
                            if (!attributes.textTransform) {
                                return {};
                            }
                            return { style: `text-transform: ${attributes.textTransform}` };
                        },
                    },
                },
            },
        ];
    },
    addCommands() {
        return {
            setTextTransform:
                (textTransform) =>
                ({ chain }) =>
                    chain().setMark("textStyle", { textTransform }).run(),
            unsetTextTransform:
                () =>
                ({ chain }) =>
                    chain()
                        .setMark("textStyle", { textTransform: null })
                        .removeEmptyTextStyle()
                        .run(),
        };
    },
});

const FONT_SIZE_OPTIONS: ReadonlyArray<{ value: string; label: string }> = [
    { value: "", label: "16px (Predeterminado)" },
    { value: "12px", label: "12px (Pequeño)" },
    { value: "14px", label: "14px (Mediano)" },
    { value: "18px", label: "18px (Grande)" },
    { value: "20px", label: "20px (Destacado)" },
    { value: "24px", label: "24px (Título)" },
    { value: "28px", label: "28px (Banner)" },
];

interface RichTextEditorProps {
    id?: string;
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
    error?: boolean;
}

export function RichTextEditor({
    id,
    value,
    onChange,
    placeholder = "Escribe una descripción detallada...",
    error = false,
}: RichTextEditorProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploadingImage, setIsUploadingImage] = useState(false);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [2, 3] },
            }),
            Underline,
            TextStyle,
            Color,
            Highlight.configure({ multicolor: true }),
            TextAlign.configure({ types: ["heading", "paragraph"] }),
            Image.configure({
                inline: false,
                allowBase64: false,
                HTMLAttributes: {
                    class: "my-3 max-w-full rounded-xl border border-slate-200 dark:border-slate-700",
                },
            }),
            FontSize,
            TextTransform,
        ],
        content: value || "",
        editorProps: {
            attributes: {
                ...(id ? { id } : {}),
                "aria-invalid": error ? "true" : "false",
                "data-placeholder": placeholder,
                class: "min-h-[150px] max-h-[360px] overflow-y-auto px-3.5 py-3 text-[16px] leading-relaxed text-slate-800 focus:outline-none dark:text-slate-100 [&_h2]:mt-3 [&_h2]:mb-1.5 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-2.5 [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:border-sky-500 [&_blockquote]:pl-3 [&_blockquote]:italic",
            },
        },
        onUpdate: ({ editor: currentEditor }) => {
            const text = currentEditor.getText().trim();
            const hasImage = currentEditor.getHTML().includes("<img");
            if (text === "" && !hasImage) {
                onChange("");
                return;
            }
            onChange(currentEditor.getHTML());
        },
    });

    useEffect(() => {
        if (!editor) {
            return;
        }
        const currentHtml = editor.getHTML();
        const normalizedValue = value || "";
        const isCurrentEmpty = editor.getText().trim() === "" && !currentHtml.includes("<img");
        if (normalizedValue === "" && isCurrentEmpty) {
            return;
        }
        if (normalizedValue !== currentHtml) {
            editor.commands.setContent(normalizedValue, { emitUpdate: false });
        }
    }, [editor, value]);

    const handleImageFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file || !editor) {
            return;
        }

        const sizeError = validateImageFileSize(file);
        if (sizeError) {
            toast.error(sizeError);
            return;
        }

        setIsUploadingImage(true);
        try {
            const formData = new FormData();
            formData.append("image", file);

            const response = await fetch("/dashboard/editor-images", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    Accept: "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                    "X-XSRF-TOKEN": getXsrfToken(),
                },
                body: formData,
            });

            if (!response.ok) {
                toast.error("No se pudo subir la imagen. Verifica que sea JPG, PNG o WebP (máx. 50 MB).");
                return;
            }

            const body = (await response.json()) as { url: string };
            editor.chain().focus().setImage({ src: body.url, alt: file.name }).run();
        } catch {
            toast.error("Error de conexión al subir la imagen.");
        } finally {
            setIsUploadingImage(false);
        }
    };

    if (!editor) {
        return null;
    }

    const currentFontSize = (editor.getAttributes("textStyle").fontSize as string | undefined) ?? "";
    const currentTextTransform =
        (editor.getAttributes("textStyle").textTransform as string | undefined) ?? "";
    const currentColor = (editor.getAttributes("textStyle").color as string | undefined) ?? "#0f172a";
    const currentBlock = editor.isActive("heading", { level: 2 })
        ? "h2"
        : editor.isActive("heading", { level: 3 })
          ? "h3"
          : "p";

    const toolBtn = (active: boolean) =>
        `inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-xs transition-colors ${
            active
                ? "bg-[#0b1a30] text-white dark:bg-sky-500 dark:text-slate-950"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        }`;

    return (
        <div
            className={`overflow-hidden rounded-xl border bg-white transition-colors dark:bg-slate-800 ${
                error
                    ? "border-destructive ring-[3px] ring-destructive/20 dark:ring-destructive/40"
                    : "border-slate-200 focus-within:border-slate-400 dark:border-slate-700"
            }`}
        >
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 border-b border-slate-200/80 bg-slate-50/80 px-2.5 py-2 dark:border-white/10 dark:bg-slate-900/50">
                {/* Block Format */}
                <select
                    aria-label="Estilo de párrafo"
                    value={currentBlock}
                    onChange={(e) => {
                        const next = e.target.value;
                        if (next === "h2") {
                            editor.chain().focus().toggleHeading({ level: 2 }).run();
                        } else if (next === "h3") {
                            editor.chain().focus().toggleHeading({ level: 3 }).run();
                        } else {
                            editor.chain().focus().setParagraph().run();
                        }
                    }}
                    className="h-7 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                    <option value="p">Párrafo</option>
                    <option value="h2">Título (H2)</option>
                    <option value="h3">Subtítulo (H3)</option>
                </select>

                {/* Font Size */}
                <select
                    aria-label="Tamaño de fuente"
                    title="Tamaño de fuente (párrafo predeterminado: 16px)"
                    value={currentFontSize}
                    onChange={(e) => {
                        const size = e.target.value;
                        if (size === "") {
                            editor.chain().focus().unsetFontSize().run();
                        } else {
                            editor.chain().focus().setFontSize(size).run();
                        }
                    }}
                    className="h-7 cursor-pointer rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                    {FONT_SIZE_OPTIONS.map((opt) => (
                        <option key={opt.value || "default"} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>

                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-white/10" />

                {/* Inline Marks */}
                <button
                    type="button"
                    title="Negrita"
                    aria-label="Negrita"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={toolBtn(editor.isActive("bold"))}
                >
                    <Bold className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Cursiva"
                    aria-label="Cursiva"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={toolBtn(editor.isActive("italic"))}
                >
                    <Italic className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Subrayado"
                    aria-label="Subrayado"
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    className={toolBtn(editor.isActive("underline"))}
                >
                    <UnderlineIcon className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Tachado"
                    aria-label="Tachado"
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    className={toolBtn(editor.isActive("strike"))}
                >
                    <Strikethrough className="size-3.5" />
                </button>

                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-white/10" />

                {/* Case / Text Transform */}
                <button
                    type="button"
                    title="MAYÚSCULAS"
                    aria-label="Mayúsculas"
                    onClick={() =>
                        currentTextTransform === "uppercase"
                            ? editor.chain().focus().unsetTextTransform().run()
                            : editor.chain().focus().setTextTransform("uppercase").run()
                    }
                    className={toolBtn(currentTextTransform === "uppercase")}
                >
                    <CaseUpper className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="minúsculas"
                    aria-label="Minúsculas"
                    onClick={() =>
                        currentTextTransform === "lowercase"
                            ? editor.chain().focus().unsetTextTransform().run()
                            : editor.chain().focus().setTextTransform("lowercase").run()
                    }
                    className={toolBtn(currentTextTransform === "lowercase")}
                >
                    <CaseLower className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Capitalizar"
                    aria-label="Capitalizar"
                    onClick={() =>
                        currentTextTransform === "capitalize"
                            ? editor.chain().focus().unsetTextTransform().run()
                            : editor.chain().focus().setTextTransform("capitalize").run()
                    }
                    className={toolBtn(currentTextTransform === "capitalize")}
                >
                    <CaseSensitive className="size-3.5" />
                </button>

                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-white/10" />

                {/* Text Color & Highlight */}
                <label
                    title="Color de texto"
                    className="relative inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    <Palette className="size-3.5" />
                    <input
                        type="color"
                        aria-label="Color de texto"
                        value={currentColor}
                        onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
                        className="absolute inset-0 size-full cursor-pointer opacity-0"
                    />
                </label>

                <label
                    title="Resaltar texto"
                    className="relative inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    <Highlighter className="size-3.5" />
                    <input
                        type="color"
                        aria-label="Color de resaltado"
                        defaultValue="#fef08a"
                        onChange={(e) =>
                            editor.chain().focus().setHighlight({ color: e.target.value }).run()
                        }
                        className="absolute inset-0 size-full cursor-pointer opacity-0"
                    />
                </label>

                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-white/10" />

                {/* Lists & Quote */}
                <button
                    type="button"
                    title="Lista con viñetas"
                    aria-label="Lista con viñetas"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={toolBtn(editor.isActive("bulletList"))}
                >
                    <List className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Lista numerada"
                    aria-label="Lista numerada"
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={toolBtn(editor.isActive("orderedList"))}
                >
                    <ListOrdered className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Cita"
                    aria-label="Cita"
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    className={toolBtn(editor.isActive("blockquote"))}
                >
                    <Quote className="size-3.5" />
                </button>

                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-white/10" />

                {/* Alignment */}
                <button
                    type="button"
                    title="Alinear a la izquierda"
                    aria-label="Alinear a la izquierda"
                    onClick={() => editor.chain().focus().setTextAlign("left").run()}
                    className={toolBtn(editor.isActive({ textAlign: "left" }))}
                >
                    <AlignLeft className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Centrar"
                    aria-label="Centrar"
                    onClick={() => editor.chain().focus().setTextAlign("center").run()}
                    className={toolBtn(editor.isActive({ textAlign: "center" }))}
                >
                    <AlignCenter className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Alinear a la derecha"
                    aria-label="Alinear a la derecha"
                    onClick={() => editor.chain().focus().setTextAlign("right").run()}
                    className={toolBtn(editor.isActive({ textAlign: "right" }))}
                >
                    <AlignRight className="size-3.5" />
                </button>

                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-white/10" />

                {/* Insert Image */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleImageFileSelected(e)}
                    className="hidden"
                />
                <button
                    type="button"
                    title="Insertar imagen"
                    aria-label="Insertar imagen"
                    disabled={isUploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className={toolBtn(false)}
                >
                    {isUploadingImage ? (
                        <Spinner className="size-3.5" />
                    ) : (
                        <ImagePlus className="size-3.5" />
                    )}
                </button>

                <span className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-white/10" />

                {/* Undo / Redo / Clear */}
                <button
                    type="button"
                    title="Deshacer"
                    aria-label="Deshacer"
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().undo()}
                    className={`${toolBtn(false)} disabled:opacity-40`}
                >
                    <Undo2 className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Rehacer"
                    aria-label="Rehacer"
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().redo()}
                    className={`${toolBtn(false)} disabled:opacity-40`}
                >
                    <Redo2 className="size-3.5" />
                </button>
                <button
                    type="button"
                    title="Limpiar formato"
                    aria-label="Limpiar formato"
                    onClick={() =>
                        editor.chain().focus().unsetAllMarks().clearNodes().run()
                    }
                    className={toolBtn(false)}
                >
                    <RemoveFormatting className="size-3.5" />
                </button>
            </div>

            <EditorContent editor={editor} />
        </div>
    );
}
