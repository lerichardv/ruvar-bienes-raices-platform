import { Head } from "@inertiajs/react";
import { Layers, Lock, Search, Settings } from "lucide-react";
import { useMemo, useState } from "react";
import { SettingFieldCard } from "./setting-field-card";
import type { SettingItem } from "./types";

interface Props {
    settings: SettingItem[];
    can: {
        manage: boolean;
    };
}

const GROUP_LABELS: Record<string, string> = {
    contacto: "Información de Contacto",
    notificaciones: "Notificaciones",
    general: "Configuración General",
};

export default function ConfigurationIndex({ settings, can }: Props) {
    const [searchQuery, setSearchQuery] = useState("");

    const filteredSettings = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) {
            return settings;
        }
        return settings.filter(
            (item) =>
                item.label.toLowerCase().includes(q) ||
                item.key.toLowerCase().includes(q) ||
                (item.description?.toLowerCase().includes(q) ?? false),
        );
    }, [settings, searchQuery]);

    const groupedSettings = useMemo(() => {
        const map = new Map<string, SettingItem[]>();
        for (const item of filteredSettings) {
            const key = item.group || "general";
            const bucket = map.get(key) ?? [];
            bucket.push(item);
            map.set(key, bucket);
        }
        return Array.from(map.entries());
    }, [filteredSettings]);

    return (
        <>
            <Head title="Configuración de Plataforma - Ruvar Bienes Raíces" />

            <div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
                            CONFIGURACIÓN DE RUVAR
                        </h1>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            PARÁMETROS INSTITUCIONALES DEL SITIO WEB Y CONTACTO COMERCIAL
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-2xs dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-300">
                        <Lock className="size-3.5 text-slate-400" />
                        <span>Claves y tipos protegidos por sistema</span>
                    </div>
                </div>

                {/* Stats Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-[#0b1a30] dark:bg-slate-800 dark:text-sky-400">
                            <Settings className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Ajustes Registrados
                            </span>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">
                                {settings.length}
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            <Layers className="size-6" />
                        </div>
                        <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Secciones Activas
                            </span>
                            <div className="text-2xl font-black text-slate-900 dark:text-white">
                                {groupedSettings.length}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-[#0d1627]">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar configuración por nombre o clave..."
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm text-slate-800 outline-none transition-colors focus:border-[#0b1a30] focus:bg-white dark:border-white/10 dark:bg-slate-900/50 dark:text-white dark:focus:border-sky-400"
                        />
                    </div>
                </div>

                {/* Grouped Setting Cards */}
                {groupedSettings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-white/10 dark:bg-[#0d1627]">
                        <Settings className="size-10 text-slate-400" />
                        <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                            No hay configuraciones disponibles
                        </h2>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Las configuraciones se inicializan desde los seeders del sistema.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {groupedSettings.map(([groupKey, items]) => (
                            <section key={groupKey} className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                                        {GROUP_LABELS[groupKey] ?? groupKey}
                                    </h2>
                                    <div className="h-px flex-1 bg-slate-200/80 dark:bg-white/10" />
                                </div>

                                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                                    {items.map((setting) => (
                                        <SettingFieldCard
                                            key={setting.id}
                                            setting={setting}
                                            canManage={can.manage}
                                        />
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
