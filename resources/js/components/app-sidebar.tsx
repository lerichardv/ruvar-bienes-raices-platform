import { Link, usePage } from "@inertiajs/react";
import {
    Building2,
    Calculator,
    ChevronDown,
    FolderKanban,
    Images,
    Inbox,
    LayoutGrid,
    Settings,
    ShieldCheck,
    User,
    Users,
} from "lucide-react";
import { useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    useSidebar,
} from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { dashboard } from "@/routes";
import type { Auth } from "@/types/auth";

export function AppSidebar() {
    const { auth, pendingPropertyRequestsCount = 0 } = usePage<{
        auth?: Auth;
        pendingPropertyRequestsCount?: number;
    }>().props;
    const { url } = usePage();
    const { state, isMobile } = useSidebar();
    const user = auth?.user;
    const isCollapsed = !isMobile && state === "collapsed";
    const canViewProjects = auth?.permissions?.proyectos?.view ?? false;
    const canViewProperties = auth?.permissions?.propiedades?.view ?? false;
    const canViewPropertyRequests = auth?.permissions?.solicitudes?.view ?? false;
    const canViewCalculator = auth?.permissions?.calculadora?.view ?? false;
    const canViewSliders = auth?.permissions?.sliders?.view ?? false;
    const canViewConfiguration = auth?.permissions?.configuracion?.view ?? false;
    const canViewUsers = auth?.permissions?.usuarios?.view ?? false;
    const canViewRoles = auth?.permissions?.roles?.view ?? false;

    const isResumenActive = url === "/dashboard";
    const isProjectsActive = url.startsWith("/dashboard/proyectos");
    const isPropertiesActive = url.startsWith("/dashboard/propiedades");
    const isPropertyRequestsActive = url.startsWith("/dashboard/solicitudes");
    const isCalculatorActive =
        url.startsWith("/dashboard/calculadora") || url.startsWith("/dashboard/bancos");
    const isSlidersActive = url.startsWith("/dashboard/sliders");
    const isConfigurationActive = url.startsWith("/dashboard/configuracion");
    const isUsersActive =
        url.startsWith("/dashboard/usuarios") || url.startsWith("/dashboard/roles");
    const [usersOpen, setUsersOpen] = useState(true);

    const initials = user?.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
        : "CR";

    const navItemClasses = (active: boolean) => {
        if (isCollapsed) {
            return `group mx-auto flex size-10 items-center justify-center rounded-xl transition-all ${
                active
                    ? "border border-slate-700/70 bg-[#131f37] text-white shadow-sm"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
            }`;
        }

        return `group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
            active
                ? "border border-slate-700/60 bg-[#131f37] font-medium text-white shadow-sm"
                : "text-slate-400 hover:bg-white/5 hover:text-white"
        }`;
    };

    const renderNavLink = ({
        href,
        label,
        active,
        icon,
        badgeCount,
    }: {
        href: string | ReturnType<typeof dashboard>;
        label: string;
        active: boolean;
        icon: React.ReactNode;
        badgeCount?: number;
    }) => {
        const hasBadge = typeof badgeCount === "number" && badgeCount > 0;
        const link = (
            <Link
                href={href}
                className={`${navItemClasses(active)} relative`}
                aria-label={hasBadge ? `${label} (${badgeCount} nuevas)` : label}
            >
                {icon}
                {!isCollapsed && <span className="flex-1 truncate">{label}</span>}
                {hasBadge &&
                    (isCollapsed ? (
                        <span
                            aria-hidden="true"
                            className="absolute right-1.5 top-1.5 size-2 rounded-full bg-sky-400 ring-2 ring-[#070e1c]"
                        />
                    ) : (
                        <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-sky-300 ring-1 ring-sky-400/30">
                            {badgeCount > 99 ? "99+" : badgeCount}
                        </span>
                    ))}
            </Link>
        );

        if (!isCollapsed) {
            return link;
        }

        return (
            <Tooltip>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent
                    side="right"
                    sideOffset={10}
                    className="rounded-lg bg-[#0b1a30] px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg"
                >
                    {label}
                </TooltipContent>
            </Tooltip>
        );
    };

    return (
        <Sidebar
            collapsible="icon"
            variant="sidebar"
            className="border-r border-white/5 bg-[#070e1c] text-slate-300"
        >
            {/* Header: Organization Logo */}
            <SidebarHeader className="border-b border-white/5 p-0">
                <div
                    className={`flex items-center justify-center transition-all duration-200 ${
                        isCollapsed ? "h-16 px-2" : "h-20 px-4"
                    }`}
                >
                    {isCollapsed ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link
                                    href={dashboard()}
                                    aria-label="RUVAR Bienes Raíces"
                                    className="flex size-10 items-center justify-center rounded-xl transition-transform hover:scale-105"
                                >
                                    <img
                                        src="/images/ruvar-monogram-white.png"
                                        alt="RUVAR"
                                        className="size-8 object-contain"
                                    />
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent
                                side="right"
                                sideOffset={10}
                                className="rounded-lg bg-[#0b1a30] px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg"
                            >
                                RUVAR Bienes Raíces
                            </TooltipContent>
                        </Tooltip>
                    ) : (
                        <Link
                            href={dashboard()}
                            className="flex items-center justify-center transition-transform hover:opacity-95"
                        >
                            <img
                                src="/images/ruvar-white.webp"
                                alt="RUVAR Bienes Raíces"
                                className="h-13 max-h-14 w-auto object-contain transition-all duration-200"
                            />
                        </Link>
                    )}
                </div>
            </SidebarHeader>

            {/* Content: Main Navigation */}
            <SidebarContent className={isCollapsed ? "px-2 py-4" : "px-3 py-4"}>
                <nav className={`flex flex-col text-sm ${isCollapsed ? "gap-2" : "gap-1.5"}`}>
                    {/* Resumen */}
                    {renderNavLink({
                        href: dashboard(),
                        label: "Resumen",
                        active: isResumenActive,
                        icon: <LayoutGrid className="size-4 shrink-0" />,
                    })}

                    {/* Proyectos */}
                    {canViewProjects &&
                        renderNavLink({
                            href: "/dashboard/proyectos",
                            label: "Proyectos",
                            active: isProjectsActive,
                            icon: <FolderKanban className="size-4 shrink-0" />,
                        })}

                    {/* Propiedades */}
                    {canViewProperties &&
                        renderNavLink({
                            href: "/dashboard/propiedades",
                            label: "Propiedades",
                            active: isPropertiesActive,
                            icon: <Building2 className="size-4 shrink-0" />,
                        })}

                    {/* Solicitudes */}
                    {canViewPropertyRequests &&
                        renderNavLink({
                            href: "/dashboard/solicitudes",
                            label: "Solicitudes",
                            active: isPropertyRequestsActive,
                            icon: <Inbox className="size-4 shrink-0" />,
                            badgeCount: pendingPropertyRequestsCount,
                        })}

                    {/* Calculadora */}
                    {canViewCalculator &&
                        renderNavLink({
                            href: "/dashboard/calculadora",
                            label: "Calculadora",
                            active: isCalculatorActive,
                            icon: <Calculator className="size-4 shrink-0" />,
                        })}

                    {/* Sliders */}
                    {canViewSliders &&
                        renderNavLink({
                            href: "/dashboard/sliders",
                            label: "Sliders",
                            active: isSlidersActive,
                            icon: <Images className="size-4 shrink-0" />,
                        })}

                    {/* Configuración */}
                    {canViewConfiguration &&
                        renderNavLink({
                            href: "/dashboard/configuracion",
                            label: "Configuración",
                            active: isConfigurationActive,
                            icon: <Settings className="size-4 shrink-0" />,
                        })}

                    {/* Opción temporalmente oculta: Artículos */}

                    {/* Usuarios (Collapsible when expanded, Popover Menu when collapsed) */}
                    {(canViewUsers || canViewRoles) &&
                        (isCollapsed ? (
                            <div className="pt-1">
                                <DropdownMenu>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <DropdownMenuTrigger asChild>
                                                <button
                                                    type="button"
                                                    aria-label="Usuarios"
                                                    className={`${navItemClasses(isUsersActive)} cursor-pointer focus:outline-hidden`}
                                                >
                                                    <Users className="size-4 shrink-0" />
                                                </button>
                                            </DropdownMenuTrigger>
                                        </TooltipTrigger>
                                        <TooltipContent
                                            side="right"
                                            sideOffset={10}
                                            className="rounded-lg bg-[#0b1a30] px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg"
                                        >
                                            Usuarios
                                        </TooltipContent>
                                    </Tooltip>

                                    <DropdownMenuContent
                                        side="right"
                                        align="start"
                                        sideOffset={10}
                                        className="w-52 rounded-xl border border-slate-700/60 bg-[#0b1528] p-1.5 text-slate-200 shadow-xl"
                                    >
                                        <DropdownMenuLabel className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Usuarios
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator className="my-1 bg-white/10" />
                                        {canViewUsers && (
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href="/dashboard/usuarios"
                                                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                                                        url.startsWith("/dashboard/usuarios")
                                                            ? "bg-[#131f37] font-semibold text-white"
                                                            : "text-slate-300 hover:bg-white/5 hover:text-white"
                                                    }`}
                                                >
                                                    <User className="size-3.5" />
                                                    <span>Lista de Usuarios</span>
                                                </Link>
                                            </DropdownMenuItem>
                                        )}
                                        {canViewRoles && (
                                            <DropdownMenuItem asChild>
                                                <Link
                                                    href="/dashboard/roles"
                                                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                                                        url.startsWith("/dashboard/roles")
                                                            ? "bg-[#131f37] font-semibold text-white"
                                                            : "text-slate-300 hover:bg-white/5 hover:text-white"
                                                    }`}
                                                >
                                                    <ShieldCheck className="size-3.5" />
                                                    <span>Roles de Usuarios</span>
                                                </Link>
                                            </DropdownMenuItem>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        ) : (
                            <div className="pt-1">
                                <button
                                    type="button"
                                    onClick={() => setUsersOpen(!usersOpen)}
                                    className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 transition-colors cursor-pointer ${
                                        isUsersActive
                                            ? "text-white"
                                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Users className="size-4 shrink-0" />
                                        <span>Usuarios</span>
                                    </div>
                                    <ChevronDown
                                        className={`size-3.5 text-slate-500 transition-transform duration-200 ${
                                            usersOpen ? "rotate-180" : ""
                                        }`}
                                    />
                                </button>

                                {usersOpen && (
                                    <div className="ml-6 mt-1 flex flex-col gap-1 border-l border-white/10 pl-3">
                                        {canViewUsers && (
                                            <Link
                                                href="/dashboard/usuarios"
                                                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                                                    url.startsWith("/dashboard/usuarios")
                                                        ? "border border-slate-700/60 bg-[#131f37] font-semibold text-white shadow-xs"
                                                        : "text-slate-400 hover:text-white"
                                                }`}
                                            >
                                                <User className="size-3.5" />
                                                <span>Lista de Usuarios</span>
                                            </Link>
                                        )}

                                        {canViewRoles && (
                                            <Link
                                                href="/dashboard/roles"
                                                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                                                    url.startsWith("/dashboard/roles")
                                                        ? "border border-slate-700/60 bg-[#131f37] font-semibold text-white shadow-xs"
                                                        : "text-slate-400 hover:text-white"
                                                }`}
                                            >
                                                <ShieldCheck className="size-3.5" />
                                                <span>Roles de Usuarios</span>
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                </nav>
            </SidebarContent>

            {/* Footer: User profile info */}
            <SidebarFooter className={`border-t border-white/5 ${isCollapsed ? "p-2.5" : "p-4"}`}>
                {isCollapsed ? (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className="mx-auto flex size-10 cursor-default items-center justify-center rounded-full bg-[#16233a] text-xs font-bold text-white ring-1 ring-white/10">
                                {initials}
                            </div>
                        </TooltipTrigger>
                        <TooltipContent
                            side="right"
                            sideOffset={10}
                            className="rounded-lg bg-[#0b1a30] px-2.5 py-1.5 text-xs text-white shadow-lg"
                        >
                            <p className="font-semibold">{user?.name || "Ricardo Valladares"}</p>
                            <p className="text-[10px] uppercase tracking-wider text-slate-400">
                                {user?.role?.name || "ADMINISTRADOR"}
                            </p>
                        </TooltipContent>
                    </Tooltip>
                ) : (
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#16233a] text-xs font-bold text-white ring-1 ring-white/10">
                            {initials}
                        </div>
                        <div className="flex flex-col truncate leading-tight">
                            <span className="truncate text-sm font-semibold text-white">
                                {user?.name || "Ricardo Valladares"}
                            </span>
                            <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                {user?.role?.name || "ADMINISTRADOR"}
                            </span>
                        </div>
                    </div>
                )}
            </SidebarFooter>
        </Sidebar>
    );
}
