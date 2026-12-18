import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowLeft, Mail, Phone, ShieldCheck } from "lucide-react";
import { PublicFooter, PublicNavbar, RuvarBadge, RuvarSurface } from "@/components/public";
import { home } from "@/routes";
import type { SiteSettings } from "@/types/auth";

export default function PrivacyPolicy() {
    const { siteSettings } = usePage<{ siteSettings?: SiteSettings }>().props;
    const contactEmail = siteSettings?.email?.trim() || "contacto@ruvarbienesraices.com";
    const contactPhone = siteSettings?.phone?.trim() || null;

    return (
        <>
            <Head title="Política de Privacidad - Ruvar Bienes Raíces" />

            <div className="ruvar-public-site flex min-h-screen flex-col bg-[#060b16] text-slate-100">
                <PublicNavbar variant="solid" />

                <main className="flex-1 pt-28 pb-16 md:pt-32 md:pb-24">
                    <div className="mx-auto w-full max-w-4xl space-y-8 px-6 md:px-12">
                        <div className="space-y-4">
                            <Link
                                href={home()}
                                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 transition-colors hover:text-sky-300"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>Volver al Inicio</span>
                            </Link>

                            <div className="space-y-3">
                                <RuvarBadge tone="sky">
                                    <ShieldCheck className="size-3.5" />
                                    <span>Transparencia y Protección de Datos</span>
                                </RuvarBadge>

                                <h1 className="text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
                                    Política de Privacidad
                                </h1>

                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    RUVAR Bienes Raíces · Última actualización: diciembre de 2026
                                </p>
                            </div>
                        </div>

                        <RuvarSurface chamfer="16px" innerClassName="space-y-8 p-6 sm:p-10">
                            <section className="space-y-2.5">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                                    1. Responsable y Alcance
                                </h2>
                                <p className="text-sm leading-relaxed text-slate-300">
                                    En <strong>RUVAR Bienes Raíces</strong> valoramos y protegemos la
                                    privacidad de los visitantes, compradores, arrendatarios e
                                    inversionistas que utilizan nuestro sitio web para explorar
                                    proyectos exclusivos, propiedades residenciales, locales
                                    comerciales, artículos informativos y herramientas de cálculo
                                    financiero. Esta Política de Privacidad describe cómo
                                    recopilamos, utilizamos y resguardamos la información personal
                                    proporcionada a través de nuestra plataforma.
                                </p>
                            </section>

                            <section className="space-y-2.5">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                                    2. Información que Recopilamos
                                </h2>
                                <p className="text-sm leading-relaxed text-slate-300">
                                    Dependiendo de la sección del sitio que utilices, podemos
                                    recopilar los siguientes datos:
                                </p>
                                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
                                    <li>
                                        <strong>Solicitudes de información y contacto:</strong>{" "}
                                        nombre, correo electrónico, número telefónico o WhatsApp,
                                        ciudad de interés y detalles sobre la propiedad, local o
                                        proyecto consultado.
                                    </li>
                                    <li>
                                        <strong>Precalificación financiera:</strong> información
                                        estimada de ingresos, prima, plazo deseado y datos de
                                        contacto necesarios para evaluar opciones de financiamiento
                                        inmobiliario con instituciones bancarias aliadas.
                                    </li>
                                    <li>
                                        <strong>Interacción en el blog:</strong> nombre, correo y
                                        contenido del comentario cuando decides participar en las
                                        publicaciones de nuestro blog inmobiliario.
                                    </li>
                                    <li>
                                        <strong>Datos técnicos de navegación:</strong> información
                                        básica de sesión y preferencias locales del navegador
                                        (como moneda seleccionada o rotación de canales de atención
                                        en WhatsApp) necesarias para el correcto funcionamiento del
                                        sitio.
                                    </li>
                                </ul>
                            </section>

                            <section className="space-y-2.5">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                                    3. Finalidad del Uso de la Información
                                </h2>
                                <p className="text-sm leading-relaxed text-slate-300">
                                    Utilizamos los datos recopilados exclusivamente para:
                                </p>
                                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
                                    <li>
                                        Brindar asesoría personalizada sobre propiedades, locales
                                        comerciales y proyectos inmobiliarios en Honduras.
                                    </li>
                                    <li>
                                        Dar seguimiento a solicitudes de visita, cotizaciones y
                                        procesos de precalificación bancaria.
                                    </li>
                                    <li>
                                        Enviar respuestas y notificaciones relacionadas con tu
                                        consulta por correo electrónico, llamada telefónica o
                                        WhatsApp.
                                    </li>
                                    <li>
                                        Moderar comentarios en el blog y mantener la seguridad e
                                        integridad de la plataforma.
                                    </li>
                                </ul>
                            </section>

                            <section className="space-y-2.5">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                                    4. Calculadora Financiera y Enlaces a Terceros
                                </h2>
                                <p className="text-sm leading-relaxed text-slate-300">
                                    Nuestra calculadora de financiamiento muestra estimaciones
                                    referenciales basadas en tasas y condiciones bancarias
                                    configuradas de forma informativa, sin constituir una aprobación
                                    crediticia formal. Al utilizar los botones de contacto por
                                    WhatsApp o enlaces externos a redes sociales, serás redirigido a
                                    plataformas de terceros sujetas a sus propias políticas de
                                    privacidad.
                                </p>
                            </section>

                            <section className="space-y-2.5">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                                    5. Resguardo y Confidencialidad
                                </h2>
                                <p className="text-sm leading-relaxed text-slate-300">
                                    Implementamos medidas técnicas y administrativas razonables para
                                    proteger tu información contra acceso no autorizado, pérdida o
                                    divulgación indebida. <strong>RUVAR Bienes Raíces</strong> no
                                    vende, alquila ni comercializa tus datos personales con terceros
                                    ajenos a la gestión de tu solicitud inmobiliaria.
                                </p>
                            </section>

                            <section className="space-y-2.5">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                                    6. Derechos del Titular y Contacto
                                </h2>
                                <p className="text-sm leading-relaxed text-slate-300">
                                    Puedes solicitar en cualquier momento el acceso, rectificación,
                                    actualización o eliminación de tus datos personales registrados
                                    en nuestra plataforma escribiéndonos a través de nuestros canales
                                    oficiales:
                                </p>
                                <div className="mt-3 flex flex-wrap gap-4 border border-white/10 bg-[#070e1c] p-4 text-xs text-slate-300">
                                    <a
                                        href={`mailto:${contactEmail}`}
                                        className="inline-flex items-center gap-2 font-semibold text-sky-300 hover:underline"
                                    >
                                        <Mail className="size-4" />
                                        <span>{contactEmail}</span>
                                    </a>
                                    {contactPhone && (
                                        <span className="inline-flex items-center gap-2 font-semibold text-slate-300">
                                            <Phone className="size-4 text-sky-400" />
                                            <span>{contactPhone}</span>
                                        </span>
                                    )}
                                </div>
                            </section>

                            <section className="space-y-2.5">
                                <h2 className="text-sm font-bold uppercase tracking-wider text-sky-300">
                                    7. Actualizaciones a esta Política
                                </h2>
                                <p className="text-sm leading-relaxed text-slate-300">
                                    Nos reservamos el derecho de actualizar esta Política de
                                    Privacidad para reflejar mejoras en nuestros servicios o cambios
                                    normativos. Cualquier modificación será publicada directamente en
                                    esta página.
                                </p>
                            </section>
                        </RuvarSurface>
                    </div>
                </main>

                <PublicFooter />
            </div>
        </>
    );
}
