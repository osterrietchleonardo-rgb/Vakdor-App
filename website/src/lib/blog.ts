import { supabase } from './supabase';
import type { BlogPost } from '@/types/supabase';
import { FALLBACK_POSTS } from '@/data/mockData';

// Los artículos los firma Leonardo, con su página «Sobre mí» (decisión del 12/12/2026: Google pide saber
// quién escribe). Los viejos dicen "Equipo Vakdor" en la base, que no se edita desde este repo.
export const AUTOR_DEL_BLOG = {
    nombre: 'Leonardo Osterrietch',
    pagina: '/sobre-mi',
    perfiles: [
        'https://www.linkedin.com/in/osterrietchleonardo/',
        'https://www.instagram.com/vakdor_leo/',
    ],
};

// Artículos dados de baja (12/12/2026). next.config.ts redirige su dirección; acá salen del blog y del sitemap.
const RETIRADOS = new Set(['inteligencia-soberana-captacion-automatica-2026']);
const vigentes = (posts: BlogPost[]) => posts.filter((p) => !RETIRADOS.has(p.slug));

// Algunos títulos guardados ya terminan en "| Vakdor" y el layout les agrega otro (title.template).
export function tituloSinMarca(titulo: string): string {
    return titulo.replace(/(\s*\|\s*Vakdor(\s+PRISMA)?)+\s*$/i, '').trim();
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
    const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });

    if (error) {
        console.error('Error fetching posts:', error);
        return vigentes(FALLBACK_POSTS);
    }

    return vigentes((data && data.length > 0) ? data : FALLBACK_POSTS);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
    if (RETIRADOS.has(slug)) return null;

    const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .single();

    if (error || !data) {
        console.log('Post not found in Supabase, checking fallback...');
        const fallbackPost = FALLBACK_POSTS.find(p => p.slug === slug);
        if (fallbackPost) return fallbackPost;

        if (error) {
            console.error('Error fetching post from Supabase:', error.message || error);
        }
        return null;
    }

    return data;
}

export async function incrementPostViews(id: string): Promise<void> {
    // @ts-expect-error
    await supabase.rpc('increment_views', { post_id: id });
}

export async function getPostsByCategory(category: string): Promise<BlogPost[]> {
    const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('category', category)
        .eq('is_published', true)
        .order('published_at', { ascending: false });

    if (error) {
        console.error('Error fetching posts by category:', error);
        return [];
    }

    return vigentes(data || []);
}
