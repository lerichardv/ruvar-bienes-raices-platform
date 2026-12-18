<x-mail::message>
# Hola, {{ $prequalification->customer->name }}

Te compartimos la respuesta respecto a tu solicitud de precalificación en **RUVAR Bienes Raíces**:

{!! nl2br(e($responseBody)) !!}

<x-mail::panel>
**Detalle de la precalificación**

@if($prequalification->property)
- **Propiedad:** {{ $prequalification->property->name }}
@endif
@if($prequalification->project)
- **Proyecto:** {{ $prequalification->project->name }}
@endif
- **Estado:** {{ $prequalification->status->label() }}
- **DNI:** {{ $prequalification->customer->dni }}
</x-mail::panel>

@if($contactPhone)
Si tienes alguna duda o deseas continuar con el siguiente paso, escríbenos o llámanos al **{{ $contactPhone }}**.
@endif

Saludos cordiales,<br>
**{{ $advisorName ?: 'Equipo Asesor' }}**<br>
RUVAR Bienes Raíces
</x-mail::message>
