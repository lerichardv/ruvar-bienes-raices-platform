import { dashboard } from "@/routes";
import { ArchivedPropertiesView } from "../properties/archived";
import type { PropertyItem } from "../properties/types";

interface Props {
    properties: PropertyItem[];
    filters: {
        search: string;
    };
    can: {
        manage: boolean;
    };
}

export default function ArchivedLocalesIndex(props: Props) {
    return <ArchivedPropertiesView {...props} propertyType="local" />;
}

ArchivedLocalesIndex.layout = {
    breadcrumbs: [
        {
            title: "Escritorio",
            href: dashboard(),
        },
        {
            title: "LOCALES",
            href: "/dashboard/locales",
        },
        {
            title: "ARCHIVADOS",
            href: "/dashboard/locales/archivados",
        },
    ],
};
