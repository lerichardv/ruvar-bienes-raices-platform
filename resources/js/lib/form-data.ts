export function getXsrfToken(): string {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
}

export function appendToFormData(formData: FormData, key: string, value: unknown): void {
    if (value === undefined || value === null) {
        return;
    }

    if (value instanceof File || value instanceof Blob) {
        formData.append(key, value);
        return;
    }

    if (typeof value === "boolean") {
        formData.append(key, value ? "1" : "0");
        return;
    }

    if (Array.isArray(value)) {
        value.forEach((item, index) => {
            appendToFormData(formData, `${key}[${index}]`, item);
        });
        return;
    }

    if (typeof value === "object") {
        for (const [childKey, childValue] of Object.entries(value)) {
            appendToFormData(formData, `${key}[${childKey}]`, childValue);
        }
        return;
    }

    formData.append(key, String(value));
}

export function buildFormData(payload: Record<string, unknown>): FormData {
    const formData = new FormData();

    for (const [key, value] of Object.entries(payload)) {
        appendToFormData(formData, key, value);
    }

    return formData;
}
