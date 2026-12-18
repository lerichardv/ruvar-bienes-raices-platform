export const COUNTRY_CODE_OPTIONS = [
    { code: "+504", label: "HN (+504)" },
    { code: "+1", label: "US/CA (+1)" },
    { code: "+502", label: "GT (+502)" },
    { code: "+503", label: "SV (+503)" },
    { code: "+505", label: "NI (+505)" },
    { code: "+506", label: "CR (+506)" },
    { code: "+507", label: "PA (+507)" },
    { code: "+52", label: "MX (+52)" },
    { code: "+34", label: "ES (+34)" },
] as const;

export function splitPhoneNumber(raw: string | null | undefined): {
    countryCode: string;
    digits: string;
} {
    const value = (raw ?? "").trim();
    if (!value) {
        return { countryCode: "+504", digits: "" };
    }

    const matched = COUNTRY_CODE_OPTIONS.find((opt) => value.startsWith(opt.code));
    if (matched) {
        const rest = value.slice(matched.code.length).replace(/\D/g, "");
        return { countryCode: matched.code, digits: rest };
    }

    const plusMatch = value.match(/^(\+\d{1,4})\s*(.*)$/);
    if (plusMatch) {
        return {
            countryCode: plusMatch[1],
            digits: plusMatch[2].replace(/\D/g, ""),
        };
    }

    return { countryCode: "+504", digits: value.replace(/\D/g, "") };
}
