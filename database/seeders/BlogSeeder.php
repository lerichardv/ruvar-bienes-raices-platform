<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\ArticleStatus;
use App\Enums\CommentStatus;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\ArticleComment;
use App\Models\AuthorProfile;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class BlogSeeder extends Seeder
{
    /**
     * Seed blog categories, author profile, richly formatted articles, and sample comments.
     */
    public function run(): void
    {
        $categories = collect([
            [
                'name' => 'Mercado Inmobiliario',
                'slug' => 'mercado-inmobiliario',
                'description' => 'Análisis de tendencias, plusvalía y zonas de mayor crecimiento.',
            ],
            [
                'name' => 'Financiamiento',
                'slug' => 'financiamiento',
                'description' => 'Consejos sobre precalificación, tasas hipotecarias y crédito.',
            ],
            [
                'name' => 'Guías de Compra',
                'slug' => 'guias-de-compra',
                'description' => 'Pasos prácticos para adquirir tu vivienda o propiedad ideal.',
            ],
            [
                'name' => 'Arquitectura y Diseño',
                'slug' => 'arquitectura-y-diseno',
                'description' => 'Tendencias contemporáneas, espacios funcionales y sostenibilidad.',
            ],
            [
                'name' => 'Inversión Comercial',
                'slug' => 'inversion-comercial',
                'description' => 'Locales comerciales, oficinas y rentabilidad corporativa.',
            ],
        ])->mapWithKeys(function (array $data): array {
            $category = ArticleCategory::firstOrCreate(
                ['slug' => $data['slug']],
                [
                    'name' => $data['name'],
                    'description' => $data['description'],
                ]
            );

            return [$data['slug'] => $category];
        });

        $editorRole = Role::query()->where('slug', 'editor-articulos')->first()
            ?? Role::query()->where('slug', 'editor')->first();

        $authorUser = User::firstOrCreate(
            ['email' => 'sofia.martinez@ruvarbienesraices.com'],
            [
                'name' => 'Sofía Martínez',
                'password' => Hash::make('12345678'),
                'email_verified_at' => now(),
                'role_id' => $editorRole?->id,
            ]
        );

        AuthorProfile::firstOrCreate(
            ['user_id' => $authorUser->id],
            [
                'slug' => 'sofia-martinez',
                'profession' => 'Especialista en Inversiones y Crédito Hipotecario',
                'company' => 'RUVAR Bienes Raíces',
                'phone' => '+504 99887766',
                'public_email' => 'sofia.martinez@ruvarbienesraices.com',
                'bio' => 'Asesora inmobiliaria enfocada en estructuración financiera, precalificación bancaria y proyectos residenciales de alta plusvalía en Honduras.',
                'facebook_url' => 'https://facebook.com/ruvarbienesraices',
                'instagram_url' => 'https://instagram.com/ruvarbienesraices',
                'linkedin_url' => 'https://linkedin.com/company/ruvar-bienes-raices',
                'whatsapp' => '+504 99887766',
                'is_active' => true,
            ]
        );

        $articlesData = [
            [
                'title' => 'Cómo Precalificar para tu Crédito Hipotecario sin Contratiempos',
                'slug' => 'como-precalificar-para-tu-credito-hipotecario',
                'short_description' => 'Conoce los documentos clave, porcentajes de prima y criterios que evalúan los bancos antes de aprobar tu financiamiento inmobiliario.',
                'image' => 'mortgage-planning.jpg',
                'status' => ArticleStatus::Published,
                'published_at' => now()->subDays(10),
                'categories' => ['financiamiento', 'guias-de-compra'],
                'content' => <<<'HTML'
<h2>¿Por qué iniciar con una precalificación?</h2>
<p>Antes de enamorarte de una propiedad o reservar una unidad en proyecto, conocer tu <strong>capacidad real de financiamiento</strong> te ahorra tiempo y te da poder de negociación frente al vendedor.</p>

<blockquote>"Una precalificación bien estructurada convierte una visita exploratoria en una oferta sólida y lista para cierre."</blockquote>

<img src="/images/blog/real-estate-keys.jpg" alt="Llaves y planificación financiera inmobiliaria" />

<h3>Documentos esenciales según tu perfil de ingresos</h3>
<ul>
    <li><strong>Empleados asalariados:</strong> Constancia de trabajo con antigüedad laboral, últimos 3 recibos de pago y estados de cuenta bancarios.</li>
    <li><strong>Independientes o empresarios:</strong> Declaraciones de impuestos, estados financieros recientes y flujo de ingresos de los últimos 6 meses.</li>
    <li><strong>Identificación vigente:</strong> Documento Nacional de Identificación (DNI) y RTN actualizado.</li>
</ul>

<h3>Recomendaciones para mejorar tu aprobación</h3>
<ol>
    <li>Mantén tus tarjetas de crédito por debajo del 30% de su límite disponible.</li>
    <li>Evita adquirir nuevos préstamos de consumo durante el proceso de evaluación.</li>
    <li>Prepara una prima mínima del 10% al 20% para acceder a mejores tasas de interés.</li>
</ol>
HTML,
            ],
            [
                'title' => 'Tendencias de Arquitectura Residencial de Lujo para 2027',
                'slug' => 'tendencias-arquitectura-residencial-lujo-2027',
                'short_description' => 'Integración interior-exterior, iluminación cálida, materiales naturales y terrazas sociales definen los proyectos residenciales más buscados.',
                'image' => 'luxury-modern-home.jpg',
                'status' => ArticleStatus::Published,
                'published_at' => now()->subDays(7),
                'categories' => ['arquitectura-y-diseno', 'mercado-inmobiliario'],
                'content' => <<<'HTML'
<h2>Espacios diseñados para el bienestar diario</h2>
<p>La arquitectura residencial contemporánea ha dejado atrás los espacios cerrados y rígidos. Hoy los compradores valoran <strong>fachadas acristaladas, ventilación cruzada y conexión directa con áreas verdes</strong>.</p>

<img src="/images/blog/modern-living-room.jpg" alt="Sala moderna con ventanales amplios" />

<h3>Elementos que más elevan la plusvalía de una vivienda</h3>
<ul>
    <li><strong>Cocinas abiertas con isla social:</strong> Funcionan como el corazón del hogar para reuniones familiares.</li>
    <li><strong>Terrazas y áreas de piscina al atardecer:</strong> Extienden el área útil de entretenimiento todo el año.</li>
    <li><strong>Iluminación arquitectónica cálida:</strong> Resalta texturas en piedra, madera de cedro y concreto visto.</li>
</ul>

<img src="/images/blog/penthouse-terrace.jpg" alt="Terraza residencial con piscina al atardecer" />

<blockquote>Invertir en diseño atemporal y materiales de bajo mantenimiento protege el valor de tu patrimonio a largo plazo.</blockquote>
HTML,
            ],
            [
                'title' => 'Locales Comerciales: Claves para Elegir la Ubicación Ideal',
                'slug' => 'locales-comerciales-claves-elegir-ubicacion-ideal',
                'short_description' => 'Analizamos flujo peatonal, visibilidad desde vías principales, estacionamiento y mezcla comercial para maximizar el retorno de tu negocio.',
                'image' => 'commercial-plaza.jpg',
                'status' => ArticleStatus::Published,
                'published_at' => now()->subDays(4),
                'categories' => ['inversion-comercial', 'mercado-inmobiliario'],
                'content' => <<<'HTML'
<h2>Ubicación, visibilidad y conveniencia</h2>
<p>Al evaluar un local comercial —ya sea para operar tu propia marca o para generar renta mensual— el <strong>entorno inmediato</strong> determina gran parte del éxito financiero.</p>

<ul>
    <li><strong>Frente de vitrina amplio:</strong> Facilita la exposición de marca desde el tráfico vehicular y peatonal.</li>
    <li><strong>Estacionamiento cómodo:</strong> Factor decisivo para clientes recurrentes en zonas urbanas densas.</li>
    <li><strong>Anclas comerciales cercanas:</strong> Bancos, supermercados y cafeterías garantizan flujo constante durante toda la semana.</li>
</ul>

<img src="/images/blog/modern-kitchen.jpg" alt="Acabados interiores contemporáneos" />

<p>En RUVAR Bienes Raíces contamos con locales estratégicos en plazas corporativas y corredores comerciales listos para entrega.</p>
HTML,
            ],
            [
                'title' => 'Penthouse vs. Casa Residencial: ¿Cuál se Adapta Mejor a tu Estilo de Vida?',
                'slug' => 'penthouse-vs-casa-residencial-estilo-de-vida',
                'short_description' => 'Comparamos seguridad, mantenimiento, amenidades verticales y privacidad para ayudarte a tomar la mejor decisión de compra.',
                'image' => 'penthouse-terrace.jpg',
                'status' => ArticleStatus::Published,
                'published_at' => now()->subDays(2),
                'categories' => ['guias-de-compra', 'arquitectura-y-diseno'],
                'content' => <<<'HTML'
<h2>Dos formatos premium, distintas prioridades</h2>
<p>Elegir entre vivir en las alturas o en una residencia unifamiliar depende de tu rutina diaria, composición familiar y objetivos patrimoniales.</p>

<img src="/images/blog/luxury-modern-home.jpg" alt="Residencia moderna al atardecer" />

<h3>Ventajas de un Penthouse en torre</h3>
<ul>
    <li>Seguridad 24/7 con control de accesos y amenidades compartidas (gimnasio, rooftop, coworking).</li>
    <li>Vistas panorámicas de la ciudad y menor tiempo dedicado al mantenimiento exterior.</li>
</ul>

<h3>Ventajas de una Casa Residencial</h3>
<ul>
    <li>Mayor privacidad, jardín propio y flexibilidad para futuras ampliaciones.</li>
    <li>Ideal para familias que buscan espacios independientes para niños y mascotas.</li>
</ul>
HTML,
            ],
            [
                'title' => 'Checklist Legal Antes de Firmar la Promesa de Compraventa',
                'slug' => 'checklist-legal-antes-de-firmar-promesa-compraventa',
                'short_description' => 'Revisión registral, solvencia municipal y cláusulas de entrega que debes confirmar antes de comprometer tu inversión.',
                'image' => 'modern-kitchen.jpg',
                'status' => ArticleStatus::Draft,
                'published_at' => null,
                'categories' => ['guias-de-compra'],
                'content' => <<<'HTML'
<h2>Seguridad jurídica en cada paso</h2>
<p>Antes de firmar cualquier documento vinculante, verifica la situación registral del inmueble en el Instituto de la Propiedad, solvencias de bienes inmuebles y fechas exactas de entrega.</p>
HTML,
            ],
        ];

        foreach ($articlesData as $item) {
            $featuredPath = $this->copyPublicImageToStorage($item['image']);

            $article = Article::updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'author_id' => $authorUser->id,
                    'title' => $item['title'],
                    'short_description' => $item['short_description'],
                    'content' => $item['content'],
                    'featured_image' => $featuredPath,
                    'status' => $item['status'],
                    'published_at' => $item['published_at'],
                ]
            );

            $categoryIds = collect($item['categories'])
                ->map(fn (string $slug): int => $categories[$slug]->id)
                ->all();

            $article->categories()->sync($categoryIds);
        }

        $firstPublished = Article::query()->where('slug', 'como-precalificar-para-tu-credito-hipotecario')->first();
        if ($firstPublished !== null && $firstPublished->comments()->count() === 0) {
            $parentComment = ArticleComment::create([
                'article_id' => $firstPublished->id,
                'name' => 'Andrea Castellanos',
                'email' => 'andrea.c@example.com',
                'message' => 'Excelente guía, me ayudó muchísimo a organizar mis estados de cuenta antes de aplicar.',
                'status' => CommentStatus::Approved,
                'moderated_by' => $authorUser->id,
                'moderated_at' => now()->subDays(5),
            ]);

            ArticleComment::create([
                'article_id' => $firstPublished->id,
                'parent_id' => $parentComment->id,
                'name' => 'Sofía Martínez',
                'email' => 'sofia.martinez@ruvarbienesraices.com',
                'message' => '¡Qué alegría saberlo, Andrea! Recuerda que puedes solicitar tu precalificación directamente desde cualquier propiedad en venta.',
                'status' => CommentStatus::Approved,
                'moderated_by' => $authorUser->id,
                'moderated_at' => now()->subDays(4),
            ]);

            ArticleComment::create([
                'article_id' => $firstPublished->id,
                'name' => 'Roberto Pineda',
                'email' => 'roberto.p@example.com',
                'message' => '¿También aplican los mismos requisitos si mis ingresos son independientes?',
                'status' => CommentStatus::Pending,
            ]);
        }
    }

    private function copyPublicImageToStorage(string $filename): ?string
    {
        $sourcePath = public_path("images/blog/{$filename}");
        if (! File::exists($sourcePath)) {
            return null;
        }

        $targetPath = "articles/{$filename}";
        Storage::disk('public')->put($targetPath, File::get($sourcePath));

        return $targetPath;
    }
}
