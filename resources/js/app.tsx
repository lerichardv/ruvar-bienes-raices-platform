import { createInertiaApp } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { initializeTheme } from "@/hooks/use-appearance";
import AppLayout from "@/layouts/app-layout";
import AuthLayout from "@/layouts/auth-layout";
import SettingsLayout from "@/layouts/settings/layout";

const appName = import.meta.env.VITE_APP_NAME || "Laravel";

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob("./pages/**/*.tsx")) as any,
    layout: (name) => {
        switch (true) {
            case name === "index":
            case name === "search/index":
            case name === "calculator/index":
            case name === "properties/index":
            case name === "properties/show":
            case name === "projects/index":
            case name === "projects/show":
                return null;
            case name.startsWith("auth/"):
                return AuthLayout;
            case name.startsWith("dashboard/settings/"):
                return [AppLayout, SettingsLayout];
            case name.startsWith("dashboard/"):
                return AppLayout;
            default:
                return null;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: "#4B5563",
    },
});

// This will set light / dark mode on load...
initializeTheme();
