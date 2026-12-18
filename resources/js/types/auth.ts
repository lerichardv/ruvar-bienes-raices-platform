export type Role = {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
    color?: string | null;
    is_system_admin?: boolean;
    users_count?: number;
    [key: string]: unknown;
};

export type User = {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    role?: Role | null;
    role_id?: number | null;
    /* @chisel-2fa */
    two_factor_enabled?: boolean;
    /* @end-chisel-2fa */
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type ModulePermission = {
    view: boolean;
    manage: boolean;
};

export type AuthPermissions = {
    propiedades: ModulePermission;
    proyectos: ModulePermission;
    solicitudes: ModulePermission;
    precalificaciones: ModulePermission;
    calculadora: ModulePermission;
    sliders: ModulePermission;
    configuracion: ModulePermission;
    articulos: ModulePermission;
    autores: ModulePermission;
    comentarios: ModulePermission;
    usuarios: ModulePermission;
    roles: ModulePermission;
};

export type WhatsAppNumberConfig = {
    country_code: string;
    number: string;
};

export type SiteSettings = {
    phone: string | null;
    email: string | null;
    whatsapp_numbers?: WhatsAppNumberConfig[];
};

export type Auth = {
    user: User;
    has_author_profile?: boolean;
    permissions?: AuthPermissions;
};

/* @chisel-passkeys */
export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};
/* @end-chisel-passkeys */

/* @chisel-2fa */
export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
/* @end-chisel-2fa */
