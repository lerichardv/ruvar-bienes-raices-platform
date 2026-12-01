import type { ImgHTMLAttributes } from 'react';

interface AppLogoIconProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
    variant?: 'light' | 'dark' | 'auto';
}

export default function AppLogoIcon({
    variant = 'auto',
    className = 'h-8 w-auto',
    alt = 'RUVAR Bienes Raíces',
    ...props
}: AppLogoIconProps) {
    if (variant === 'light') {
        return (
            <img
                src="/images/ruvar.webp"
                alt={alt}
                {...props}
                className={`object-contain ${className}`}
            />
        );
    }

    if (variant === 'dark') {
        return (
            <img
                src="/images/ruvar-white.webp"
                alt={alt}
                {...props}
                className={`object-contain ${className}`}
            />
        );
    }

    return (
        <>
            <img
                src="/images/ruvar.webp"
                alt={alt}
                {...props}
                className={`object-contain dark:hidden ${className}`}
            />
            <img
                src="/images/ruvar-white.webp"
                alt={alt}
                {...props}
                className={`object-contain hidden dark:block ${className}`}
            />
        </>
    );
}
