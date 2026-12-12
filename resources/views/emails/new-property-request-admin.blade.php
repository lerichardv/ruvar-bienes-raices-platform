<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nueva Solicitud de Propiedad — RUVAR Bienes Raíces</title>
</head>
<body style="margin:0;padding:0;background-color:#060b16;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e2e8f0;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#060b16;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background-color:#0b1528;border:1px solid #1e2d48;border-radius:14px;overflow:hidden;">
                    {{-- Accent bar --}}
                    <tr>
                        <td style="height:4px;background:linear-gradient(90deg,#38bdf8 0%,#10b981 100%);font-size:0;line-height:0;">&nbsp;</td>
                    </tr>

                    {{-- Branded Header --}}
                    <tr>
                        <td style="background-color:#070e1c;padding:28px 32px;border-bottom:1px solid #17253d;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td valign="middle">
                                        <img
                                            src="{{ $logoUrl }}"
                                            alt="RUVAR Bienes Raíces"
                                            height="34"
                                            style="display:block;height:34px;width:auto;border:0;outline:none;text-decoration:none;color:#ffffff;font-weight:800;font-size:18px;letter-spacing:0.12em;"
                                        >
                                    </td>
                                    <td align="right" valign="middle">
                                        <span style="display:inline-block;padding:5px 12px;background-color:#0c2340;border:1px solid #38bdf84d;border-radius:4px;font-size:10px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#7dd3fc;">
                                            Nueva Solicitud
                                        </span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    {{-- Intro --}}
                    <tr>
                        <td style="padding:32px 32px 20px 32px;">
                            <p style="margin:0 0 8px 0;font-size:11px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#38bdf8;">
                                Captación de Propiedades
                            </p>
                            <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.25;font-weight:800;color:#ffffff;letter-spacing:-0.01em;">
                                {{ $propertyRequest->name }} desea publicar una propiedad con RUVAR
                            </h1>
                            <p style="margin:0;font-size:14px;line-height:1.6;color:#94a3b8;">
                                Se ha registrado una nueva solicitud desde el formulario del sitio web. Puedes responder directamente a este correo o gestionar el seguimiento completo desde el panel administrativo.
                            </p>
                        </td>
                    </tr>

                    {{-- Property Summary Card --}}
                    <tr>
                        <td style="padding:0 32px 20px 32px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#070e1c;border:1px solid #1b2a44;border-radius:10px;">
                                <tr>
                                    <td style="padding:18px 20px;border-bottom:1px solid #16233a;">
                                        <span style="display:inline-block;padding:4px 10px;border-radius:4px;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;{{ $propertyRequest->listing_type->value === 'sale' ? 'background-color:#064e3b;color:#6ee7b7;' : 'background-color:#0c4a6e;color:#7dd3fc;' }}">
                                            {{ $propertyRequest->listing_type->label() }}
                                        </span>
                                        <span style="display:inline-block;margin-left:8px;padding:4px 10px;border-radius:4px;background-color:#132038;color:#e2e8f0;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">
                                            {{ $propertyRequest->property_type->label() }}
                                        </span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:18px 20px;">
                                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                                            <tr>
                                                <td style="padding:0 0 12px 0;width:50%;vertical-align:top;">
                                                    <div style="font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#64748b;margin-bottom:4px;">
                                                        Propietario
                                                    </div>
                                                    <div style="font-size:14px;font-weight:700;color:#ffffff;">
                                                        {{ $propertyRequest->name }}
                                                    </div>
                                                </td>
                                                <td style="padding:0 0 12px 12px;width:50%;vertical-align:top;">
                                                    <div style="font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#64748b;margin-bottom:4px;">
                                                        Zona / Ubicación
                                                    </div>
                                                    <div style="font-size:14px;font-weight:700;color:#ffffff;">
                                                        {{ $propertyRequest->location }}
                                                    </div>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style="padding:0;width:50%;vertical-align:top;">
                                                    <div style="font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#64748b;margin-bottom:4px;">
                                                        Teléfono / WhatsApp
                                                    </div>
                                                    <div style="font-size:14px;font-weight:600;color:#cbd5e1;">
                                                        <a href="tel:{{ $propertyRequest->phone }}" style="color:#7dd3fc;text-decoration:none;">
                                                            {{ $propertyRequest->phone }}
                                                        </a>
                                                    </div>
                                                </td>
                                                <td style="padding:0 0 0 12px;width:50%;vertical-align:top;">
                                                    <div style="font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#64748b;margin-bottom:4px;">
                                                        Correo Electrónico
                                                    </div>
                                                    <div style="font-size:14px;font-weight:600;color:#cbd5e1;word-break:break-all;">
                                                        <a href="mailto:{{ $propertyRequest->email }}" style="color:#7dd3fc;text-decoration:none;">
                                                            {{ $propertyRequest->email }}
                                                        </a>
                                                    </div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                @if($propertyRequest->message)
                                    <tr>
                                        <td style="padding:16px 20px;border-top:1px solid #16233a;background-color:#091224;">
                                            <div style="font-size:10px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#64748b;margin-bottom:6px;">
                                                Mensaje del Propietario
                                            </div>
                                            <p style="margin:0;font-size:14px;line-height:1.6;color:#cbd5e1;white-space:pre-line;">{{ $propertyRequest->message }}</p>
                                        </td>
                                    </tr>
                                @endif
                            </table>
                        </td>
                    </tr>

                    {{-- CTA Buttons --}}
                    <tr>
                        <td style="padding:8px 32px 32px 32px;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                                <tr>
                                    <td style="border-radius:6px;background-color:#ffffff;">
                                        <a
                                            href="{{ $dashboardUrl }}"
                                            style="display:inline-block;padding:13px 24px;font-size:12px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#060b16;text-decoration:none;"
                                        >
                                            Gestionar en el Dashboard &rarr;
                                        </a>
                                    </td>
                                    @if($whatsappUrl)
                                        <td style="width:12px;">&nbsp;</td>
                                        <td style="border-radius:6px;background-color:#059669;">
                                            <a
                                                href="{{ $whatsappUrl }}"
                                                style="display:inline-block;padding:13px 20px;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#ffffff;text-decoration:none;"
                                            >
                                                Abrir WhatsApp
                                            </a>
                                        </td>
                                    @endif
                                </tr>
                            </table>
                        </td>
                    </tr>

                    {{-- Footer --}}
                    <tr>
                        <td style="background-color:#070e1c;padding:20px 32px;border-top:1px solid #17253d;text-align:center;">
                            <p style="margin:0;font-size:11px;line-height:1.6;color:#64748b;">
                                Notificación automática enviada por <strong style="color:#94a3b8;">RUVAR Bienes Raíces</strong>.<br>
                                Recibida el {{ $propertyRequest->created_at?->format('d/m/Y H:i') ?? now()->format('d/m/Y H:i') }}.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
