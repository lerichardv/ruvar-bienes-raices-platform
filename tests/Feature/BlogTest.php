<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Enums\ArticleStatus;
use App\Enums\CommentStatus;
use App\Models\Article;
use App\Models\ArticleCategory;
use App\Models\ArticleComment;
use App\Models\AuthorProfile;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BlogTest extends TestCase
{
    use RefreshDatabase;

    private function createEditorUser(): User
    {
        $role = Role::firstOrCreate(
            ['slug' => 'editor-articulos'],
            ['name' => 'Editor de Artículos'],
        );
        $viewPerm = Permission::firstOrCreate(
            ['module' => 'articulos', 'action' => 'view'],
            ['name' => 'Ver Artículos'],
        );
        $managePerm = Permission::firstOrCreate(
            ['module' => 'articulos', 'action' => 'manage'],
            ['name' => 'Gestionar Artículos'],
        );
        $role->permissions()->syncWithoutDetaching([$viewPerm->id, $managePerm->id]);

        return User::factory()->create(['role_id' => $role->id]);
    }

    private function createAdminUser(): User
    {
        $role = Role::firstOrCreate(['slug' => 'admin'], ['name' => 'Administrador']);

        return User::factory()->create(['role_id' => $role->id]);
    }

    public function test_editor_can_create_and_edit_own_article_with_multiple_categories_but_not_others(): void
    {
        Storage::fake('public');
        $editorA = $this->createEditorUser();
        $editorB = $this->createEditorUser();

        $cat1 = ArticleCategory::factory()->create(['name' => 'Mercado']);
        $cat2 = ArticleCategory::factory()->create(['name' => 'Financiamiento']);

        $this->actingAs($editorA)
            ->post(route('dashboard.articles.store'), [
                'title' => 'Guía de Inversión Inmobiliaria',
                'short_description' => 'Resumen de inversión.',
                'content' => '<p>Contenido completo del artículo.</p>',
                'featured_image' => UploadedFile::fake()->image('cover.jpg'),
                'status' => ArticleStatus::Draft->value,
                'category_ids' => [$cat1->id, $cat2->id],
            ])
            ->assertRedirect();

        $article = Article::query()->firstOrFail();
        $this->assertSame($editorA->id, $article->author_id);
        $this->assertSame(ArticleStatus::Draft, $article->status);
        $this->assertSame(2, $article->categories()->count());

        // Editor A can publish their own article
        $this->actingAs($editorA)
            ->patch(route('dashboard.articles.toggle-status', $article))
            ->assertRedirect();
        $this->assertSame(ArticleStatus::Published, $article->fresh()?->status);

        // Editor B cannot edit or archive Editor A's article
        $this->actingAs($editorB)
            ->put(route('dashboard.articles.update', $article), [
                'title' => 'Intento de edición ajena',
                'short_description' => 'No permitido.',
                'content' => '<p>Texto</p>',
                'status' => ArticleStatus::Draft->value,
            ])
            ->assertForbidden();

        $this->actingAs($editorB)
            ->delete(route('dashboard.articles.destroy', $article))
            ->assertForbidden();
    }

    public function test_featured_image_is_required_when_creating_an_article(): void
    {
        $editor = $this->createEditorUser();

        $this->actingAs($editor)
            ->post(route('dashboard.articles.store'), [
                'title' => 'Artículo sin imagen',
                'short_description' => 'Resumen.',
                'content' => '<p>Contenido</p>',
                'status' => ArticleStatus::Draft->value,
            ])
            ->assertSessionHasErrors(['featured_image']);
    }

    public function test_article_archive_restore_and_permanent_delete_workflow(): void
    {
        $admin = $this->createAdminUser();
        $article = Article::factory()->create(['author_id' => $admin->id]);

        // Archive (soft delete)
        $this->actingAs($admin)
            ->delete(route('dashboard.articles.destroy', $article))
            ->assertRedirect();

        $this->assertSoftDeleted('articles', ['id' => $article->id]);

        // Restore
        $this->actingAs($admin)
            ->post(route('dashboard.articles.restore', $article))
            ->assertRedirect();

        $this->assertDatabaseHas('articles', ['id' => $article->id, 'deleted_at' => null]);

        // Archive again and force delete
        $article->delete();
        $this->actingAs($admin)
            ->delete(route('dashboard.articles.force-destroy', $article))
            ->assertRedirect();

        $this->assertDatabaseMissing('articles', ['id' => $article->id]);
    }

    public function test_guest_comments_require_moderation_and_support_direct_replies(): void
    {
        $admin = $this->createAdminUser();
        $article = Article::factory()->create(['status' => ArticleStatus::Published]);

        $this->post(route('blog.comments.store', $article->slug), [
            'name' => 'Juan Pérez',
            'email' => 'juan@example.com',
            'message' => 'Excelente artículo informativo.',
        ])->assertRedirect();

        $comment = ArticleComment::query()->firstOrFail();
        $this->assertSame(CommentStatus::Pending, $comment->status);

        // Approve comment
        $this->actingAs($admin)
            ->patch(route('dashboard.comments.approve', $comment))
            ->assertRedirect();

        $this->assertSame(CommentStatus::Approved, $comment->fresh()?->status);

        // Guest replies to approved comment
        $this->post(route('blog.comments.store', $article->slug), [
            'parent_id' => $comment->id,
            'name' => 'Laura Gómez',
            'email' => 'laura@example.com',
            'message' => 'Totalmente de acuerdo.',
        ])->assertRedirect();

        $reply = ArticleComment::query()->where('parent_id', $comment->id)->firstOrFail();
        $this->assertSame(CommentStatus::Pending, $reply->status);

        // Admin rejects the reply
        $this->actingAs($admin)
            ->patch(route('dashboard.comments.reject', $reply))
            ->assertRedirect();

        $this->assertSame(CommentStatus::Rejected, $reply->fresh()?->status);
    }

    public function test_admin_can_create_author_and_public_profile_is_accessible(): void
    {
        $admin = $this->createAdminUser();
        $editor = $this->createEditorUser();

        $this->actingAs($admin)
            ->post(route('dashboard.authors.store'), [
                'user_id' => $editor->id,
                'profession' => 'Asesora Hipotecaria',
                'company' => 'RUVAR Bienes Raíces',
                'phone_country_code' => '+504',
                'phone_number' => '99887766',
                'facebook_url' => 'https://facebook.com/sofia',
                'whatsapp_country_code' => '+504',
                'whatsapp_number' => '99887766',
            ])
            ->assertRedirect();

        $profile = AuthorProfile::query()->firstOrFail();
        $this->assertSame($editor->id, $profile->user_id);
        $this->assertSame('Asesora Hipotecaria', $profile->profession);

        Article::factory()->create([
            'author_id' => $profile->user_id,
            'status' => ArticleStatus::Published,
        ]);

        $this->get(route('blog.authors.show', $profile->slug))
            ->assertOk();
    }

    public function test_connected_editor_can_access_dashboard_manage_own_posts_and_edit_own_author_profile(): void
    {
        Storage::fake('public');
        $editor = $this->createEditorUser();
        $profile = AuthorProfile::factory()->create([
            'user_id' => $editor->id,
            'profession' => 'Asesor',
        ]);

        // Can access dashboard & articles
        $this->actingAs($editor)->get(route('dashboard'))->assertOk();
        $this->actingAs($editor)->get(route('dashboard.articles.index'))->assertOk();

        // Cannot manage other authors
        $this->actingAs($editor)->get(route('dashboard.authors.index'))->assertForbidden();

        // Can view and edit own author profile
        $this->actingAs($editor)->get(route('dashboard.authors.my-profile'))->assertOk();
        $this->actingAs($editor)
            ->put(route('dashboard.authors.my-profile.update'), [
                'profession' => 'Director Editorial',
                'company' => 'RUVAR',
                'phone_country_code' => '+504',
                'phone_number' => '99001122',
            ])
            ->assertRedirect();

        $this->assertSame('Director Editorial', $profile->fresh()?->profession);

        // Can create, edit, archive, and permanently delete own post
        $this->actingAs($editor)
            ->post(route('dashboard.articles.store'), [
                'title' => 'Mi Artículo Propio',
                'short_description' => 'Descripción corta.',
                'content' => '<p>Contenido.</p>',
                'featured_image' => UploadedFile::fake()->image('cover.jpg'),
                'status' => ArticleStatus::Published->value,
            ])
            ->assertRedirect();

        $article = Article::query()->where('author_id', $editor->id)->firstOrFail();

        $this->actingAs($editor)->delete(route('dashboard.articles.destroy', $article))->assertRedirect();
        $this->assertSoftDeleted('articles', ['id' => $article->id]);

        $this->actingAs($editor)->delete(route('dashboard.articles.force-destroy', $article))->assertRedirect();
        $this->assertDatabaseMissing('articles', ['id' => $article->id]);
    }
}
