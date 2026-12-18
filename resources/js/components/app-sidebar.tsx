import { Link, usePage } from "@inertiajs/react";
import {
    Briefcase,
    Building2,
    Calculator,
    ChevronDown,
    FileText,
    FolderKanban,
    Home,
    Images,
    Inbox,
    LayoutGrid,
    MessageSquare,
    PenTool,
    Settings,
    ShieldCheck,
    Store,
    Tag,
    User,
    Users,
} from "lucide-react";
import { type ReactNode, useState } from "react";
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
    const {
        auth,
        pendingPropertyRequestsCount = 0,
        pendingPrequalificationsCount = 0,
        pendingCommentsCount = 0,
    } = usePage<{
        auth?: Auth;
        pendingPropertyRequestsCount?: number;
        pendingPrequalificationsCount?: number;
        pendingCommentsCount?: number;
    }>().props;
    const { url } = usePage();
    const { state, isMobile } = useSidebar();
    const user = auth?.user;
    const isCollapsed = !isMobile && state === "collapsed";
    const canViewProjects = auth?.permissions?.proyectos?.view ?? false;
    const canViewProperties = auth?.permissions?.propiedades?.view ?? false;
    const canViewPropertyRequests = auth?.permissions?.solicitudes?.view ?? false;
    const canViewPrequalifications = auth?.permissions?.precalificaciones?.view ?? false;
    const canViewCalculator = auth?.permissions?.calculadora?.view ?? false;
    const canViewSliders = auth?.permissions?.sliders?.view ?? false;
    const canViewArticles = auth?.permissions?.articulos?.view ?? false;
    const canViewAuthors = auth?.permissions?.autores?.view ?? false;
    const canViewComments = auth?.permissions?.comentarios?.view ?? false;
    const hasAuthorProfile = auth?.has_author_profile ?? false;
    const canViewConfiguration = auth?.permissions?.configuracion?.view ?? false;
    const canViewUsers = auth?.permissions?.usuarios?.view ?? false;
    const canViewRoles = auth?.permissions?.roles?.view ?? false;

    const isResumenActive = url === "/dashboard";
    const isProjectsActive = url.startsWith("/dashboard/proyectos");
    const isPropertiesActive = url.startsWith("/dashboard/propiedades");
    const isLocalesActive = url.startsWith("/dashboard/locales");
    const isInmueblesActive = isProjectsActive || isPropertiesActive || isLocalesActive;
    const isPropertyRequestsActive = url.startsWith("/dashboard/solicitudes");
    const isPrequalificationsActive = url.startsWith("/dashboard/precalificaciones");
    const isCustomersActive = url.startsWith("/dashboard/clientes");
    const isCalculatorActive =
        url.startsWith("/dashboard/calculadora") || url.startsWith("/dashboard/bancos");
    const isSlidersActive = url.startsWith("/dashboard/sliders");
    const isArticlesActive =
        url.startsWith("/dashboard/articulos") &&
        !url.startsWith("/dashboard/articulos/categorias");
    const isCategoriesActive = url.startsWith("/dashboard/articulos/categorias");
    const isCommentsActive = url.startsWith("/dashboard/comentarios");
    const isAuthorsActive = url.startsWith("/dashboard/autores");
    const isMyAuthorProfileActive = url.startsWith("/dashboard/mi-perfil-autor");
    const isBlogActive =
        isArticlesActive ||
        isCategoriesActive ||
        isCommentsActive ||
        isAuthorsActive ||
        isMyAuthorProfileActive;
    const isConfigurationActive = url.startsWith("/dashboard/configuracion");
    const isAdminActive =
        isCustomersActive ||
        isPropertyRequestsActive ||
        isPrequalificationsActive ||
        isCalculatorActive ||
        isConfigurationActive;
    const isUsersActive =
        url.startsWith("/dashboard/usuarios") || url.startsWith("/dashboard/roles");
    const [inmueblesOpen, setInmueblesOpen] = useState(true);
    const [blogOpen, setBlogOpen] = useState(true);
    const [adminOpen, setAdminOpen] = useState(true);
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

    const renderCollapsibleGroup = ({
        label,
        icon,
        active,
        open,
        onToggle,
        items,
    }: {
        label: string;
        icon: ReactNode;
        active: boolean;
        open: boolean;
        onToggle: () => void;
        items: Array<{
            href: string;
            label: string;
            active: boolean;
            icon: ReactNode;
            badgeCount?: number;
        }>;
    }) => {
        if (items.length === 0) {
            return null;
        }

        if (isCollapsed) {
            return (
                <div className="pt-1">
                    <DropdownMenu>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        type="button"
                                        aria-label={label}
                                        className={`${navItemClasses(active)} cursor-pointer focus:outline-hidden`}
                                    >
                                        {icon}
                                    </button>
                                </DropdownMenuTrigger>
                            </TooltipTrigger>
                            <TooltipContent
                                side="right"
                                sideOffset={10}
                                className="rounded-lg bg-[#0b1a30] px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg"
                            >
                                {label}
                            </TooltipContent>
                        </Tooltip>

                        <DropdownMenuContent
                            side="right"
                            align="start"
                            sideOffset={10}
                            className="w-52 rounded-xl border border-slate-700/60 bg-[#0b1528] p-1.5 text-slate-200 shadow-xl"
                        >
                            <DropdownMenuLabel className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {label}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="my-1 bg-white/10" />
                            {items.map((item) => (
                                <DropdownMenuItem key={item.href} asChild>
                                    <Link
                                        href={item.href}
                                        className={`flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                                            item.active
                                                ? "bg-[#131f37] font-semibold text-white"
                                                : "text-slate-300 hover:bg-white/5 hover:text-white"
                                        }`}
                                    >
                                        <span className="flex items-center gap-2.5">
                                            {item.icon}
                                            <span>{item.label}</span>
                                        </span>
                                        {item.badgeCount !== undefined && item.badgeCount > 0 && (
                                            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-500/20 px-1.5 text-[10px] font-bold tabular-nums text-sky-300">
                                                {item.badgeCount > 99 ? "99+" : item.badgeCount}
                                            </span>
                                        )}
                                    </Link>
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            );
        }

        return (
            <div className="pt-1">
                <button
                    type="button"
                    onClick={onToggle}
                    className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 transition-colors cursor-pointer ${
                        active ? "text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                >
                    <div className="flex items-center gap-3">
                        {icon}
                        <span>{label}</span>
                    </div>
                    <ChevronDown
                        className={`size-3.5 text-slate-500 transition-transform duration-200 ${
                            open ? "rotate-180" : ""
                        }`}
                    />
                </button>

                {open && (
                    <div className="ml-6 mt-1 flex flex-col gap-1 border-l border-white/10 pl-3">
                        {items.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                                    item.active
                                        ? "border border-slate-700/60 bg-[#131f37] font-semibold text-white shadow-xs"
                                        : "text-slate-400 hover:text-white"
                                }`}
                            >
                                <span className="flex items-center gap-2.5">
                                    {item.icon}
                                    <span>{item.label}</span>
                                </span>
                                {item.badgeCount !== undefined && item.badgeCount > 0 && (
                                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-500/20 px-1.5 text-[10px] font-bold tabular-nums text-sky-300">
                                        {item.badgeCount > 99 ? "99+" : item.badgeCount}
                                    </span>
                                )}
                            </Link>
                        ))}
                    </div>
                )}
            </div>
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

                    {/* Inmuebles */}
                    {renderCollapsibleGroup({
                        label: "Inmuebles",
                        icon: <Home className="size-4 shrink-0" />,
                        active: isInmueblesActive,
                        open: inmueblesOpen,
                        onToggle: () => setInmueblesOpen(!inmueblesOpen),
                        items: [
                            ...(canViewProjects
                                ? [
                                      {
                                          href: "/dashboard/proyectos",
                                          label: "Proyectos",
                                          active: isProjectsActive,
                                          icon: <FolderKanban className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                            ...(canViewProperties
                                ? [
                                      {
                                          href: "/dashboard/propiedades",
                                          label: "Propiedades",
                                          active: isPropertiesActive,
                                          icon: <Building2 className="size-3.5 shrink-0" />,
                                      },
                                      {
                                          href: "/dashboard/locales",
                                          label: "Locales",
                                          active: isLocalesActive,
                                          icon: <Store className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                        ],
                    })}

                    {/* Administración */}
                    {renderCollapsibleGroup({
                        label: "Administración",
                        icon: <Briefcase className="size-4 shrink-0" />,
                        active: isAdminActive,
                        open: adminOpen,
                        onToggle: () => setAdminOpen(!adminOpen),
                        items: [
                            ...(canViewPrequalifications
                                ? [
                                      {
                                          href: "/dashboard/clientes",
                                          label: "Clientes",
                                          active: isCustomersActive,
                                          icon: <Users className="size-3.5 shrink-0" />,
                                      },
                                      {
                                          href: "/dashboard/precalificaciones",
                                          label: "Precalificaciones",
                                          active: isPrequalificationsActive,
                                          icon: <ShieldCheck className="size-3.5 shrink-0" />,
                                          badgeCount: pendingPrequalificationsCount,
                                      },
                                  ]
                                : []),
                            ...(canViewPropertyRequests
                                ? [
                                      {
                                          href: "/dashboard/solicitudes",
                                          label: "Solicitudes",
                                          active: isPropertyRequestsActive,
                                          icon: <Inbox className="size-3.5 shrink-0" />,
                                          badgeCount: pendingPropertyRequestsCount,
                                      },
                                  ]
                                : []),
                            ...(canViewCalculator
                                ? [
                                      {
                                          href: "/dashboard/calculadora",
                                          label: "Calculadora",
                                          active: isCalculatorActive,
                                          icon: <Calculator className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                            ...(canViewConfiguration
                                ? [
                                      {
                                          href: "/dashboard/configuracion",
                                          label: "Configuración",
                                          active: isConfigurationActive,
                                          icon: <Settings className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                        ],
                    })}

                    {/* Sliders (Root Level) */}
                    {canViewSliders &&
                        renderNavLink({
                            href: "/dashboard/sliders",
                            label: "Sliders",
                            active: isSlidersActive,
                            icon: <Images className="size-4 shrink-0" />,
                        })}

                    {/* Blog */}
                    {renderCollapsibleGroup({
                        label: "Blog",
                        icon: <PenTool className="size-4 shrink-0" />,
                        active: isBlogActive,
                        open: blogOpen,
                        onToggle: () => setBlogOpen(!blogOpen),
                        items: [
                            ...(canViewArticles
                                ? [
                                      {
                                          href: "/dashboard/articulos",
                                          label: "Artículos",
                                          active: isArticlesActive,
                                          icon: <FileText className="size-3.5 shrink-0" />,
                                      },
                                      {
                                          href: "/dashboard/articulos/categorias",
                                          label: "Categorías",
                                          active: isCategoriesActive,
                                          icon: <Tag className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                            ...(canViewComments
                                ? [
                                      {
                                          href: "/dashboard/comentarios",
                                          label: "Comentarios",
                                          active: isCommentsActive,
                                          icon: <MessageSquare className="size-3.5 shrink-0" />,
                                          badgeCount: pendingCommentsCount,
                                      },
                                  ]
                                : []),
                            ...(canViewAuthors
                                ? [
                                      {
                                          href: "/dashboard/autores",
                                          label: "Autores",
                                          active: isAuthorsActive,
                                          icon: <Users className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                            ...(hasAuthorProfile
                                ? [
                                      {
                                          href: "/dashboard/mi-perfil-autor",
                                          label: "Mi Perfil de Autor",
                                          active: isMyAuthorProfileActive,
                                          icon: <User className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                        ],
                    })}

                    {/* Usuarios */}
                    {renderCollapsibleGroup({
                        label: "Usuarios",
                        icon: <Users className="size-4 shrink-0" />,
                        active: isUsersActive,
                        open: usersOpen,
                        onToggle: () => setUsersOpen(!usersOpen),
                        items: [
                            ...(canViewUsers
                                ? [
                                      {
                                          href: "/dashboard/usuarios",
                                          label: "Lista de Usuarios",
                                          active: url.startsWith("/dashboard/usuarios"),
                                          icon: <User className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                            ...(canViewRoles
                                ? [
                                      {
                                          href: "/dashboard/roles",
                                          label: "Roles de Usuarios",
                                          active: url.startsWith("/dashboard/roles"),
                                          icon: <ShieldCheck className="size-3.5 shrink-0" />,
                                      },
                                  ]
                                : []),
                        ],
                    })}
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
