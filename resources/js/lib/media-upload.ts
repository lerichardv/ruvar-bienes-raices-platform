export const MAX_IMAGE_UPLOAD_MB = 50;
export const MAX_VIDEO_UPLOAD_MB = 100;

export const MAX_IMAGE_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_MB * 1024 * 1024;
export const MAX_VIDEO_UPLOAD_BYTES = MAX_VIDEO_UPLOAD_MB * 1024 * 1024;

export function validateImageFileSize(file: File): string | null {
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
        return `La imagen "${file.name}" supera el límite máximo de ${MAX_IMAGE_UPLOAD_MB} MB.`;
    }

    return null;
}

export function validateVideoFileSize(file: File): string | null {
    if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
        return `El video "${file.name}" supera el límite máximo de ${MAX_VIDEO_UPLOAD_MB} MB.`;
    }

    return null;
}
