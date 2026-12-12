<x-mail::message>
# Hola, {{ $propertyRequest->name }}

{!! nl2br(e($emailBody)) !!}

<x-mail::panel>
**Resumen de tu solicitud en RUVAR Bienes Raíces**

- **Tipo de inmueble:** {{ $propertyRequest->property_type->label() }}
- **Operación:** {{ $propertyRequest->listing_type->label() }}
- **Zona / Ubicación:** {{ $propertyRequest->location }}
</x-mail::panel>

@if($contactPhone)
Si prefieres atención inmediata, también puedes escribirnos o llamarnos al **{{ $contactPhone }}**.
@endif

Saludos cordiales,<br>
**{{ $advisorName ?: 'Equipo Asesor' }}**<br>
RUVAR Bienes Raíces
</x-mail::message>
