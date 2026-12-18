import { type RefObject, useEffect, useRef } from "react";
import { getGsap } from "@/lib/gsap";

export function useShowcaseReveal(
    sectionRef: RefObject<HTMLElement | null>,
    filterKey?: string,
) {
    const hasMountedRef = useRef(false);

    useEffect(() => {
        const root = sectionRef.current;
        if (!root) {
            return;
        }

        const { gsap, ScrollTrigger } = getGsap();
        const mm = gsap.matchMedia();

        mm.add("(prefers-reduced-motion: no-preference)", () => {
            if (hasMountedRef.current && filterKey !== undefined) {
                const filteredCards = root.querySelectorAll<HTMLElement>("[data-reveal-card]");
                if (filteredCards.length > 0) {
                    gsap.fromTo(
                        filteredCards,
                        { y: 16, opacity: 0 },
                        {
                            y: 0,
                            opacity: 1,
                            duration: 0.45,
                            stagger: 0.045,
                            ease: "expo.out",
                            clearProps: "transform",
                        },
                    );
                }
                return;
            }

            hasMountedRef.current = true;

            const headers = root.querySelectorAll<HTMLElement>("[data-reveal-header]");
            if (headers.length > 0) {
                gsap.fromTo(
                    headers,
                    { y: 22, opacity: 0 },
                    {
                        y: 0,
                        opacity: 1,
                        duration: 0.7,
                        stagger: 0.07,
                        ease: "expo.out",
                        clearProps: "transform",
                        scrollTrigger: {
                            trigger: root,
                            start: "top 86%",
                            end: "bottom 14%",
                            toggleActions: "play reverse play reverse",
                        },
                    },
                );
            }

            const surface = root.querySelector<HTMLElement>("[data-reveal-surface]");
            if (surface) {
                gsap.fromTo(
                    surface,
                    { y: 26, scale: 0.985, opacity: 0 },
                    {
                        y: 0,
                        scale: 1,
                        opacity: 1,
                        duration: 0.8,
                        ease: "expo.out",
                        clearProps: "transform",
                        scrollTrigger: {
                            trigger: surface,
                            start: "top 88%",
                            end: "bottom 12%",
                            toggleActions: "play reverse play reverse",
                        },
                    },
                );
            }

            const cards = root.querySelectorAll<HTMLElement>("[data-reveal-card]");
            if (cards.length > 0) {
                gsap.set(cards, { y: 28, opacity: 0 });
                ScrollTrigger.batch(cards, {
                    start: "top 88%",
                    end: "bottom 12%",
                    onEnter: (batch) => {
                        gsap.to(batch, {
                            y: 0,
                            opacity: 1,
                            duration: 0.7,
                            stagger: 0.08,
                            ease: "expo.out",
                            overwrite: "auto",
                            clearProps: "transform",
                        });
                    },
                    onLeave: (batch) => {
                        gsap.to(batch, {
                            y: -18,
                            opacity: 0,
                            duration: 0.35,
                            ease: "power2.in",
                            overwrite: "auto",
                        });
                    },
                    onEnterBack: (batch) => {
                        gsap.to(batch, {
                            y: 0,
                            opacity: 1,
                            duration: 0.7,
                            stagger: 0.08,
                            ease: "expo.out",
                            overwrite: "auto",
                            clearProps: "transform",
                        });
                    },
                    onLeaveBack: (batch) => {
                        gsap.to(batch, {
                            y: 28,
                            opacity: 0,
                            duration: 0.35,
                            ease: "power2.in",
                            overwrite: "auto",
                        });
                    },
                });
            }
        });

        return () => mm.revert();
    }, [sectionRef, filterKey]);
}
