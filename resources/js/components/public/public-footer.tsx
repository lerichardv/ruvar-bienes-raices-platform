import { Link } from "@inertiajs/react";
import { home } from "@/routes";
import { FloatingWhatsAppButton } from "./floating-whatsapp-button";

export function PublicFooter() {
    return (
        <footer className="border-t border-white/10 bg-[#040811] py-12 text-slate-400">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 text-center md:flex-row md:px-12 md:text-left">
                <div className="flex flex-col items-center gap-3 md:items-start">
                    <Link href={home()}>
                        <img
                            src="/images/ruvar-white.webp"
                            alt="RUVAR Bienes Raíces"
                            loading="lazy"
                            className="h-10 w-auto object-contain"
                        />
                    </Link>
                    <p className="max-w-sm text-xs leading-relaxed text-slate-500">
                        Gestión integral de propiedades residenciales, proyectos exclusivos y
                        portafolios de inversión inmobiliaria.
                    </p>
                </div>

                <div className="flex flex-col items-center gap-4 md:items-end">
                    <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-bold uppercase tracking-wider text-slate-300">
                        <Link href={home()} className="transition-colors hover:text-sky-300">
                            Inicio
                        </Link>
                        <Link href="/proyectos" className="transition-colors hover:text-sky-300">
                            Proyectos
                        </Link>
                        <Link href="/propiedades" className="transition-colors hover:text-sky-300">
                            Propiedades
                        </Link>
                        <Link href="/locales" className="transition-colors hover:text-sky-300">
                            Locales
                        </Link>
                        <Link href="/calculadora" className="transition-colors hover:text-sky-300">
                            Calculadora
                        </Link>
                        <Link
                            href="/politica-de-privacidad"
                            className="transition-colors hover:text-sky-300"
                        >
                            Política de Privacidad
                        </Link>
                    </div>
                    <p className="text-xs text-slate-500">
                        © {new Date().getFullYear()} RUVAR Bienes Raíces. Todos los derechos
                        reservados.
                    </p>
                </div>
            </div>
            <FloatingWhatsAppButton />
        </footer>
    );
}
