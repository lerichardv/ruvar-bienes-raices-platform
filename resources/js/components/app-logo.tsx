interface AppLogoProps {
    variant?: 'light' | 'dark' | 'auto';
    size?: 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
    showSubtitle?: boolean;
}

export default function AppLogo({
    variant = 'auto',
    size = 'md',
    className = '',
}: AppLogoProps) {
    const sizeClasses = {
        sm: 'h-8',
        md: 'h-11',
        lg: 'h-14',
        xl: 'h-18',
    }[size] || 'h-11';

    if (variant === 'light') {
        return (
            <div className={`flex items-center justify-center gap-3 py-1 ${className}`}>
                <img
                    src="/images/ruvar.webp"
                    alt="RUVAR Bienes Raíces"
                    className={`${sizeClasses} w-auto object-contain transition-transform duration-200`}
                />
            </div>
        );
    }

    if (variant === 'dark') {
        return (
            <div className={`flex items-center justify-center gap-3 py-1 ${className}`}>
                <img
                    src="/images/ruvar-white.webp"
                    alt="RUVAR Bienes Raíces"
                    className={`${sizeClasses} w-auto object-contain transition-transform duration-200`}
                />
            </div>
        );
    }

    return (
        <div className={`flex items-center justify-center gap-3 py-1 ${className}`}>
            <img
                src="/images/ruvar.webp"
                alt="RUVAR Bienes Raíces"
                className={`${sizeClasses} w-auto object-contain transition-transform duration-200 dark:hidden`}
            />
            <img
                src="/images/ruvar-white.webp"
                alt="RUVAR Bienes Raíces"
                className={`${sizeClasses} w-auto object-contain transition-transform duration-200 hidden dark:block`}
            />
        </div>
    );
}
