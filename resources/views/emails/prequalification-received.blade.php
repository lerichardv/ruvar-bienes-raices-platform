<x-mail::message>
# Hola, {{ $prequalification->customer->name }}

Hemos recibido correctamente tu solicitud de precalificación crediticia en **RUVAR Bienes Raíces**. Nuestro equipo revisará tu información y te responderá por este medio a la brevedad.

<x-mail::panel>
**Resumen de tu solicitud**

@if($prequalification->property)
- **Propiedad:** {{ $prequalification->property->name }}
@endif
@if($prequalification->project)
- **Proyecto:** {{ $prequalification->project->name }}
@endif
- **DNI:** {{ $prequalification->customer->dni }}
- **Ciudad:** {{ $prequalification->city }}
- **Tipo de ingreso:** {{ $prequalification->income_type->label() }}
- **Ingreso mensual:** L {{ number_format((float) $prequalification->income_value, 2) }}
@if($prequalification->employment_tenure)
- **Tiempo laborando:** {{ $prequalification->employment_tenure }}
@endif
</x-mail::panel>

@if($contactPhone)
Si deseas agilizar el proceso, también puedes contactarnos al **{{ $contactPhone }}**.
@endif

Saludos cordiales,<br>
**Equipo RUVAR Bienes Raíces**
</x-mail::message>
