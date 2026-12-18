import { Head, useForm } from "@inertiajs/react";
import { Globe, Save } from "lucide-react";
import { type FormEvent } from "react";
import { toast } from "sonner";
import { AuthorProfileFields, splitPhoneNumber } from "@/components/blog/author-profile-fields";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { dashboard } from "@/routes";
import type { BlogAuthorItem } from "../types";

interface Props {
	author: BlogAuthorItem;
}

export default function MyAuthorProfile({ author }: Props) {
	const phoneParts = splitPhoneNumber(author.phone);
	const whatsappParts = splitPhoneNumber(author.whatsapp);

	const { data, setData, post, processing, errors, clearErrors } = useForm<{
		_method: string;
		profession: string;
		company: string;
		phone_country_code: string;
		phone_number: string;
		public_email: string;
		bio: string;
		avatar: File | null;
		remove_avatar: boolean;
		facebook_url: string;
		instagram_url: string;
		linkedin_url: string;
		x_url: string;
		whatsapp_country_code: string;
		whatsapp_number: string;
	}>({
		_method: "PUT",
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
	});

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		post("/dashboard/mi-perfil-autor", {
			forceFormData: true,
			preserveScroll: true,
			onSuccess: () => toast.success("Tu perfil de autor ha sido actualizado."),
			onError: () => toast.error("Revisa los campos del formulario."),
		});
	};

	return (
		<>
			<Head title="Mi Perfil de Autor - Ruvar Bienes Raíces" />

			<div className="flex-1 space-y-6 bg-[#f8fafc] p-6 md:p-8 dark:bg-[#080d16]">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h1 className="text-2xl font-black uppercase tracking-tight text-[#0b1a30] dark:text-white">
							MI PERFIL DE AUTOR
						</h1>
						<p className="mt-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
							ACTUALIZA TU INFORMACIÓN PROFESIONAL, CONTACTO Y REDES SOCIALES
						</p>
					</div>

					{author.is_active && (
						<a
							href={`/blog/autores/${author.slug}`}
							target="_blank"
							rel="noreferrer"
							className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold uppercase tracking-wider text-slate-700 shadow-xs hover:bg-slate-50 dark:border-white/10 dark:bg-[#0d1627] dark:text-slate-200"
						>
							<Globe className="size-4" />
							<span>Ver Perfil Público</span>
						</a>
					)}
				</div>

				<form
					onSubmit={handleSubmit}
					noValidate
					className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs dark:border-white/10 dark:bg-[#0d1627]"
				>
					<AuthorProfileFields
						data={data}
						errors={errors}
						existingAvatarUrl={author.avatar_url}
						onChange={(field, value) => {
							setData((prev) => ({ ...prev, [field]: value }));
							clearErrors(field);
						}}
						inputClassName="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-white/10 dark:bg-[#080d16]"
						labelClassName="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
					/>

					<div className="flex justify-end">
						<Button
							type="submit"
							disabled={processing}
							className="cursor-pointer rounded-xl"
						>
							{processing ? (
								<Spinner className="mr-2 size-4" />
							) : (
								<Save className="mr-2 size-4" />
							)}
							Guardar Mi Perfil
						</Button>
					</div>
				</form>
			</div>
		</>
	);
}

MyAuthorProfile.layout = {
	breadcrumbs: [
		{
			title: "Escritorio",
			href: dashboard(),
		},
		{
			title: "MI PERFIL DE AUTOR",
			href: "/dashboard/mi-perfil-autor",
		},
	],
};
