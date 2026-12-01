import { ImageGalleryField, type ImageGalleryFieldProps } from "@/components/image-gallery-field";

export function PropertyGalleryField(props: ImageGalleryFieldProps) {
    return (
        <ImageGalleryField
            droppableId="property-gallery"
            dropzoneLabel="Haz clic para subir imágenes de la propiedad"
            {...props}
        />
    );
}
