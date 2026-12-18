import { useForm } from '@inertiajs/react';
import React, { useEffect } from 'react';
import { toast } from 'sonner';
import { FormSheet } from '@/components/dashboard/form-sheet';
import type { RoleOption, UserFormData, UserItem } from './types';
import { UserForm } from './user-form';

interface UserSheetProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    user: UserItem | null;
    roles: RoleOption[];
    onSuccess?: () => void;
}

export function UserSheet({
    isOpen,
    onOpenChange,
    user,
    roles,
    onSuccess,
}: UserSheetProps) {
    const isEditing = Boolean(user);

    const defaultRoleId = roles[0]?.id ? String(roles[0].id) : '';

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
        reset,
        clearErrors,
        setError,
    } = useForm<UserFormData>({
        name: '',
        email: '',
        role_id: defaultRoleId,
        password: '',
        password_confirmation: '',
    });

    // Populate or reset form whenever user or isOpen changes
    useEffect(() => {
        clearErrors();
        if (user) {
            setData({
                name: user.name,
                email: user.email,
                role_id: user.role_id ? String(user.role_id) : defaultRoleId,
                password: '',
                password_confirmation: '',
            });
        } else {
            setData({
                name: '',
                email: '',
                role_id: defaultRoleId,
                password: '',
                password_confirmation: '',
            });
        }
    }, [user, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Client-side confirmation guard
        if (data.password && data.password !== data.password_confirmation) {
            setError('password_confirmation', 'Las contraseñas no coinciden.');
            return;
        }

        if (isEditing && user) {
            put(`/dashboard/usuarios/${user.id}`, {
                onSuccess: () => {
                    toast.success('Usuario actualizado exitosamente.');
                    onOpenChange(false);
                    reset();
                    onSuccess?.();
                },
            });
        } else {
            post('/dashboard/usuarios', {
                onSuccess: () => {
                    toast.success('Usuario creado exitosamente.');
                    onOpenChange(false);
                    reset();
                    onSuccess?.();
                },
            });
        }
    };

    return (
        <FormSheet
            open={isOpen}
            onOpenChange={onOpenChange}
            title={isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}
            description={
                isEditing
                    ? `Modifica los datos personales, rol o credenciales de ${user?.name}.`
                    : 'Ingresa la información del nuevo integrante y asigna su rol dentro de RUVAR.'
            }
            formId="user-sheet-form"
            submitLabel={isEditing ? 'Actualizar Usuario' : 'Guardar Usuario'}
            processing={processing}
            size="2xl"
        >
            <UserForm
                formId="user-sheet-form"
                data={data}
                setData={setData}
                errors={errors}
                roles={roles}
                isEditing={isEditing}
                onSubmit={handleSubmit}
            />
        </FormSheet>
    );
}
