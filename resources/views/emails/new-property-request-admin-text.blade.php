RUVAR BIENES RAÍCES — NUEVA SOLICITUD DE PROPIEDAD
==================================================

Un propietario ha completado el formulario para publicar su inmueble con RUVAR Bienes Raíces.

DATOS DEL PROPIETARIO
- Nombre: {{ $propertyRequest->name }}
- Teléfono / WhatsApp: {{ $propertyRequest->phone }}
- Correo: {{ $propertyRequest->email }}

DETALLES DE LA PROPIEDAD
- Operación: {{ $propertyRequest->listing_type->label() }}
- Tipo de inmueble: {{ $propertyRequest->property_type->label() }}
- Zona / Ubicación: {{ $propertyRequest->location }}
@if($propertyRequest->message)
- Mensaje:
{{ $propertyRequest->message }}
@endif

GESTIONAR EN EL DASHBOARD:
{{ $dashboardUrl }}
@if($whatsappUrl)

CONTACTAR POR WHATSAPP:
{{ $whatsappUrl }}
@endif

Recibida el {{ $propertyRequest->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i') }}.
