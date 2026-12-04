import { Link, usePage } from "@inertiajs/react";
import { ArrowUpRight, Building2, FolderKanban, Menu, MessageCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { home } from "@/routes";
import type { SiteSettings } from "@/types/auth";
import { RuvarButton, RuvarIconButton } from "./ruvar-button";

interface PublicNavbarProps {
	variant?: "overlay" | "solid";
}

function buildContactHref(siteSettings?: SiteSettings): {
	href: string;
	isExternal: boolean;
} | null {
	const rawPhone = siteSettings?.phone?.trim() ?? "";
	const digits = rawPhone.replace(/\D+/g, "");

	if (digits.length > 0) {
		const message = encodeURIComponent(
			"Hola, me gustaría recibir asesoría sobre las propiedades y proyectos de RUVAR Bienes Raíces.",
		);
		return {
			href: `https://wa.me/${digits}?text=${message}`,
			isExternal: true,
		};
	}

	const email = siteSettings?.email?.trim() ?? "";
	if (email.length > 0) {
		return {
			href: `mailto:${email}`,
			isExternal: true,
		};
	}

	return null;
}

export function PublicNavbar({ variant = "overlay" }: PublicNavbarProps) {
	const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
	const [isScrolled, setIsScrolled] = useState(false);
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	useEffect(() => {
		if (variant !== "overlay") {
			return;
		}

		const onScroll = () => {
			setIsScrolled(window.scrollY > 32);
		};

		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, [variant]);

	const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, selector: string) => {
		const target = document.querySelector(selector);
		setMobileMenuOpen(false);

		if (target) {
			e.preventDefault();
			const prefersReducedMotion = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			target.scrollIntoView({
				behavior: prefersReducedMotion ? "auto" : "smooth",
				block: "start",
			});
		}
	};

	const contactTarget = buildContactHref(siteSettings);
	const isOverlay = variant === "overlay";

	const headerClasses = isOverlay
		? `fixed inset-x-0 top-0 z-40 transition-all duration-300 ${isScrolled || mobileMenuOpen
			? "bg-[#060b16]/92 shadow-lg shadow-black/30 backdrop-blur-md"
			: "bg-gradient-to-b from-[#060b16]/85 via-[#060b16]/45 to-transparent"
		}`
		: "sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 text-slate-800 backdrop-blur-md dark:border-white/10 dark:bg-[#060b16]/95 dark:text-slate-100";

	const navLinkClasses = isOverlay
		? "text-xs font-bold uppercase tracking-widest text-slate-200 transition-colors hover:text-sky-300"
		: "text-xs font-bold uppercase tracking-widest text-slate-700 transition-colors hover:text-[#0b1a30] dark:text-slate-200 dark:hover:text-sky-300";

	return (
		<header className={headerClasses}>
			<div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 md:px-12">
				<Link
					href={home()}
					className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
				>
					{isOverlay ? (
						<img
							src="/images/ruvar-white.webp"
							alt="RUVAR Bienes Raíces"
							className="h-11 w-auto object-contain sm:h-12"
						/>
					) : (
						<>
							<img
								src="/images/ruvar.webp"
								alt="RUVAR Bienes Raíces"
								className="h-11 w-auto object-contain sm:h-12 dark:hidden"
							/>
							<img
								src="/images/ruvar-white.webp"
								alt="RUVAR Bienes Raíces"
								className="hidden h-11 w-auto object-contain sm:h-12 dark:block"
							/>
						</>
					)}
				</Link>

				<nav aria-label="Navegación principal" className="flex items-center gap-3 sm:gap-6">
					<div className="hidden items-center gap-6 md:flex">
						<a
							href="/#inicio"
							onClick={(e) => handleSectionClick(e, "#inicio")}
							className={navLinkClasses}
						>
							Inicio
						</a>
						<a
							href="/#proyectos"
							onClick={(e) => handleSectionClick(e, "#proyectos")}
							className={`inline-flex items-center gap-1.5 ${navLinkClasses}`}
						>
							<FolderKanban className="size-3.5 text-sky-400" />
							<span>Proyectos</span>
						</a>
						<a
							href="/#propiedades"
							onClick={(e) => handleSectionClick(e, "#propiedades")}
							className={`inline-flex items-center gap-1.5 ${navLinkClasses}`}
						>
							<Building2 className="size-3.5 text-sky-400" />
							<span>Propiedades</span>
						</a>
					</div>

					{contactTarget && (
						<RuvarButton
							href={contactTarget.href}
							openInNewTab={contactTarget.isExternal}
							variant={isOverlay ? "outline" : "institutional"}
							size="sm"
						>
							<MessageCircle className="size-3.5 text-emerald-400" />
							<span>Contactar</span>
							<ArrowUpRight className="size-3.5" />
						</RuvarButton>
					)}

					<div className="md:hidden">
						<RuvarIconButton
							size="sm"
							variant={isOverlay ? "outline" : "institutional"}
							aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
							onClick={() => setMobileMenuOpen((prev) => !prev)}
						>
							{mobileMenuOpen ? (
								<X className="size-4" />
							) : (
								<Menu className="size-4" />
							)}
						</RuvarIconButton>
					</div>
				</nav>
			</div>

			{/* Mobile Dropdown Navigation */}
			{mobileMenuOpen && (
				<div className="border-t border-white/10 bg-[#060b16]/95 px-6 py-4 backdrop-blur-md md:hidden">
					<div className="flex flex-col gap-3">
						<a
							href="/#inicio"
							onClick={(e) => handleSectionClick(e, "#inicio")}
							className="py-1.5 text-xs font-bold uppercase tracking-widest text-slate-200 transition-colors hover:text-sky-300"
						>
							Inicio
						</a>
						<a
							href="/#proyectos"
							onClick={(e) => handleSectionClick(e, "#proyectos")}
							className="inline-flex items-center gap-2 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-200 transition-colors hover:text-sky-300"
						>
							<FolderKanban className="size-3.5 text-sky-400" />
							<span>Proyectos</span>
						</a>
						<a
							href="/#propiedades"
							onClick={(e) => handleSectionClick(e, "#propiedades")}
							className="inline-flex items-center gap-2 py-1.5 text-xs font-bold uppercase tracking-widest text-slate-200 transition-colors hover:text-sky-300"
						>
							<Building2 className="size-3.5 text-sky-400" />
							<span>Propiedades</span>
						</a>
					</div>
				</div>
			)}
		</header>
	);
}
