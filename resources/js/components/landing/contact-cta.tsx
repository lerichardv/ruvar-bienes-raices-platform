import { usePage } from "@inertiajs/react";
import { ArrowUpRight, Building2, CheckCircle2, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { RuvarBadge, RuvarButton, RuvarSurface } from "@/components/public";
import { useShowcaseReveal } from "@/hooks/use-showcase-reveal";
import type { SiteSettings } from "@/types/auth";
import { PropertyRequestModal } from "./property-request-modal";

const CUSTOMER_HIGHLIGHTS = [
    "Asesoría patrimonial personalizada",
    "Portafolio inmobiliario verificado",
    "Acompañamiento integral en cada operación",
] as const;

export function ContactCta() {
    const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const sectionRef = useRef<HTMLElement | null>(null);
    useShowcaseReveal(sectionRef);

    const formattedPhone = siteSettings?.phone?.trim() || null;
    const formattedEmail = siteSettings?.email?.trim() || null;

    return (
        <section
            ref={sectionRef}
            id="contacto"
            aria-labelledby="contact-cta-heading"
            className="scroll-mt-20 border-t border-white/10 bg-[#060b16] py-20 md:py-24"
        >
            <div className="mx-auto max-w-7xl px-6 md:px-12">
                <div data-reveal-surface>
                    <RuvarSurface
                        chamfer="20px"
                        className="shadow-2xl shadow-black/50"
                        innerClassName="relative overflow-hidden bg-[#0a1324] p-8 sm:p-10 lg:p-14"
                    >
                        {/* Subtle architectural ambient glow */}
                        <div
                            aria-hidden="true"
                            className="ruvar-ambient-drift pointer-events-none absolute -top-28 -right-24 size-96 rounded-full bg-sky-400/10 blur-3xl"
                        />
                        <div
                            aria-hidden="true"
                            className="ruvar-ambient-drift pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-emerald-400/6 blur-3xl"
                        />

                    <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                        {/* Left Copy Column */}
                        <div className="space-y-6 lg:col-span-7">
                            <RuvarBadge tone="sky">
                                <Sparkles className="size-3.5" />
                                <span>Clientes Felices</span>
                            </RuvarBadge>

                            <div className="space-y-4">
                                <h2
                                    id="contact-cta-heading"
                                    className="text-3xl font-bold uppercase leading-[1.1] tracking-tight text-white sm:text-4xl lg:text-[2.6rem]"
                                >
                                    Sé parte de los clientes felices que confían en{" "}
                                    <span className="text-sky-300">RUVAR</span>
                                </h2>

                                <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                                    Familias, inversionistas y aliados corporativos ya trabajan con
                                    nosotros para concretar operaciones seguras y estratégicas.
                                    ¿Deseas vender o alquilar tu inmueble? Comparte los datos de tu
                                    propiedad y recibe acompañamiento directo de nuestro equipo
                                    asesor.
                                </p>
                            </div>

                            <ul className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
                                {CUSTOMER_HIGHLIGHTS.map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-2.5 text-xs font-medium text-slate-300"
                                    >
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Right Form CTA Column */}
                        <div className="lg:col-span-5">
                            <div className="rounded-xl border border-white/10 bg-[#060b16]/75 p-6 backdrop-blur-md sm:p-7">
                                <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-sky-300">
                                    Publica tu Propiedad con Nosotros
                                </p>
                                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                                    Completa el formulario con los datos de tu inmueble en venta o
                                    alquiler y un asesor de RUVAR Bienes Raíces te contactará a la
                                    brevedad.
                                </p>

                                <div className="mt-6">
                                    <RuvarButton
                                        type="button"
                                        variant="primary"
                                        size="lg"
                                        className="w-full"
                                        onClick={() => setIsRequestModalOpen(true)}
                                    >
                                        <Building2 className="size-4 shrink-0 text-sky-700" />
                                        <span>Publicar mi Propiedad</span>
                                        <ArrowUpRight className="size-4 shrink-0" />
                                    </RuvarButton>
                                </div>

                                {(formattedPhone || formattedEmail) && (
                                    <div className="mt-6 flex flex-col gap-1.5 border-t border-white/10 pt-4 text-xs text-slate-400">
                                        {formattedPhone && (
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-semibold text-slate-500">
                                                    WhatsApp / Tel.
                                                </span>
                                                <span className="font-medium text-slate-200">
                                                    {formattedPhone}
                                                </span>
                                            </div>
                                        )}
                                        {formattedEmail && (
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-semibold text-slate-500">
                                                    Correo
                                                </span>
                                                <span className="truncate font-medium text-slate-200">
                                                    {formattedEmail}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </RuvarSurface>
                </div>
            </div>

            <PropertyRequestModal open={isRequestModalOpen} onOpenChange={setIsRequestModalOpen} />
        </section>
    );
}
