import { useForm } from "@inertiajs/react";
import { type FormEvent, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { splitPhoneNumber } from "@/components/blog/author-profile-fields";
import { FormSheet } from "@/components/dashboard/form-sheet";
import type { BlogAuthorItem } from "../types";
import { AuthorForm, type AuthorFormData, type AuthorUserOption } from "./author-form";

interface AuthorSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    author: BlogAuthorItem | null;
    availableUsers: AuthorUserOption[];
}

function buildInitialData(
    author: BlogAuthorItem | null,
    availableUsers: AuthorUserOption[],
): AuthorFormData {
    if (!author) {
        return {
            user_id: availableUsers[0] ? String(availableUsers[0].id) : "",
            profession: "",
            company: "",
            phone_country_code: "+504",
            phone_number: "",
            public_email: "",
            bio: "",
            avatar: null,
            remove_avatar: false,
            facebook_url: "",
            instagram_url: "",
            linkedin_url: "",
            x_url: "",
            whatsapp_country_code: "+504",
            whatsapp_number: "",
        };
    }

    const phoneParts = splitPhoneNumber(author.phone);
    const whatsappParts = splitPhoneNumber(author.whatsapp);

    return {
        _method: "PUT",
        user_id: String(author.user_id),
        profession: author.profession,
        company: author.company ?? "",
        phone_country_code: phoneParts.countryCode,
        phone_number: phoneParts.digits,
        public_email: author.public_email ?? "",
        bio: author.bio ?? "",
        avatar: null,
        remove_avatar: false,
        facebook_url: author.facebook_url ?? "",
        instagram_url: author.instagram_url ?? "",
        linkedin_url: author.linkedin_url ?? "",
        x_url: author.x_url ?? "",
        whatsapp_country_code: whatsappParts.countryCode,
        whatsapp_number: whatsappParts.digits,
    };
}

export function AuthorSheet({
    open,
    onOpenChange,
    author,
    availableUsers,
}: AuthorSheetProps) {
    const isEditing = author !== null;

    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<AuthorFormData>(buildInitialData(null, availableUsers));

    const userOptions = useMemo(() => {
        if (!author) {
            return availableUsers;
        }

        const currentUser: AuthorUserOption = {
            id: author.user_id,
            name: author.name,
            email: author.email,
        };

        const hasCurrent = availableUsers.some((u) => u.id === currentUser.id);
        return hasCurrent ? availableUsers : [currentUser, ...availableUsers];
    }, [availableUsers, author]);

    useEffect(() => {
        if (!open) {
            return;
        }

        if (author) {
            setData(buildInitialData(author, availableUsers));
        } else {
            reset();
            setData(buildInitialData(null, availableUsers));
        }
        clearErrors();
    }, [open, author, availableUsers]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const targetUrl = author ? `/dashboard/autores/${author.id}` : "/dashboard/autores";

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success(
                    author
                        ? "Autor actualizado correctamente."
                        : "Perfil de autor vinculado correctamente.",
                );
                onOpenChange(false);
            },
            onError: () => {
                toast.error("Revisa los campos del formulario.");
            },
        });
    };

    return (
        <FormSheet
            open={open}
            onOpenChange={onOpenChange}
            title={isEditing ? "Editar Autor" : "Nuevo Autor"}
            description="Selecciona un usuario de la base de datos para conectarlo a este perfil público de autor."
            formId="author-sheet-form"
            submitLabel={isEditing ? "Guardar Cambios" : "Vincular Autor"}
            processing={processing}
            submitDisabled={!isEditing && userOptions.length === 0}
            size="xl"
        >
            <AuthorForm
                formId="author-sheet-form"
                data={data}
                errors={errors}
                userOptions={userOptions}
                existingAvatarUrl={author?.avatar_url}
                onChange={(field, value) => {
                    setData((prev) => ({ ...prev, [field]: value }));
                    clearErrors(field);
                }}
                onSubmit={handleSubmit}
            />
        </FormSheet>
    );
}
