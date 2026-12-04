interface PartnerLogo {
    name: string;
    src: string;
}

const CORPORATE_PARTNERS: readonly PartnerLogo[] = [
    { name: "Geostone Smart Surfaces", src: "/images/partners/geostone.svg" },
    { name: "Franz Keller", src: "/images/partners/franz-keller.svg" },
    { name: "Atelier Nord", src: "/images/partners/atelier-nord.svg" },
    { name: "Kronberg", src: "/images/partners/kronberg.svg" },
    { name: "Monolith", src: "/images/partners/monolith.svg" },
    { name: "Voss Architektur", src: "/images/partners/voss-architektur.svg" },
    { name: "Valora Capital", src: "/images/partners/valora-capital.svg" },
    { name: "Lumen Glassworks", src: "/images/partners/lumen-glass.svg" },
    { name: "Aurelia Residences", src: "/images/partners/aurelia-living.svg" },
    { name: "Terra Estructuras", src: "/images/partners/terra-estructuras.svg" },
];

const TRACK_COPIES = [false, true] as const;

export function PartnersMarquee() {
    return (
        <section
            aria-label="Aliados y firmas corporativas"
            className="border-t border-white/10 bg-[#050912] py-8 sm:py-11"
        >
            <div className="ruvar-marquee-viewport mx-auto max-w-[1600px]">
                <div className="ruvar-marquee-track">
                    {TRACK_COPIES.map((isDuplicate) => (
                        <ul
                            key={isDuplicate ? "duplicate" : "primary"}
                            aria-hidden={isDuplicate || undefined}
                            className={`ruvar-marquee-group flex shrink-0 items-center gap-14 pr-14 sm:gap-20 sm:pr-20 md:gap-24 md:pr-24 ${
                                isDuplicate ? "ruvar-marquee-duplicate" : ""
                            }`}
                        >
                            {CORPORATE_PARTNERS.map((partner) => (
                                <li
                                    key={`${isDuplicate ? "dup-" : ""}${partner.name}`}
                                    className="flex shrink-0 items-center justify-center px-2"
                                >
                                    <img
                                        src={partner.src}
                                        alt={isDuplicate ? "" : partner.name}
                                        loading="eager"
                                        decoding="async"
                                        draggable={false}
                                        className="h-12 w-auto max-w-[215px] select-none object-contain opacity-85 transition-opacity duration-300 hover:opacity-100 sm:h-16 sm:max-w-[265px]"
                                    />
                                </li>
                            ))}
                        </ul>
                    ))}
                </div>
            </div>
        </section>
    );
}
