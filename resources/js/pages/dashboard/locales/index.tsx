import { dashboard } from "@/routes";
import { PropertiesManagementView } from "../properties/index";
import type {
    PropertyFilters,
    PropertyItem,
    PropertyProjectSummary,
    PropertyStats,
} from "../properties/types";

interface Props {
    properties: PropertyItem[];
    projects: PropertyProjectSummary[];
    stats: PropertyStats;
    filters: PropertyFilters;
    can: {
        manage: boolean;
    };
}

export default function LocalesIndex(props: Props) {
    return <PropertiesManagementView {...props} propertyType="local" />;
}

LocalesIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "LOCALES",
            href: "/dashboard/locales",
        },
    ],
};
