import DOMPurify from "dompurify";
import { useMemo } from "react";

interface RichTextContentProps {
    content: string;
    className?: string;
}

const HTML_TAG_PATTERN = /<\/?[a-z][\s\S]*>/i;

const ALLOWED_TAGS = [
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "strike",
    "h1",
    "h2",
    "h3",
    "h4",
    "ul",
    "ol",
    "li",
    "blockquote",
    "span",
    "mark",
    "a",
    "img",
];

const ALLOWED_ATTR = ["style", "href", "target", "rel", "src", "alt", "title", "class"];

export function RichTextContent({ content, className = "" }: RichTextContentProps) {
    const isHtml = HTML_TAG_PATTERN.test(content);

    const sanitizedHtml = useMemo(() => {
        if (!isHtml) {
            return "";
        }

        return DOMPurify.sanitize(content, {
            ALLOWED_TAGS,
            ALLOWED_ATTR,
        });
    }, [content, isHtml]);

    if (!isHtml) {
        return (
            <p
                className={`whitespace-pre-line text-sm leading-relaxed text-slate-300 sm:text-base ${className}`}
            >
                {content}
            </p>
        );
    }

    return (
        <div
            className={`ruvar-rich-text ${className}`}
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
    );
}
