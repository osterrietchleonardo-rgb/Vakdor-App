import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CtaAgendarLink } from '@/components/CtaAgendarLink';
import { SuscripcionNewsletter } from '@/components/SuscripcionNewsletter';
import { getPostBySlug, getPublishedPosts, tituloSinMarca, AUTOR_DEL_BLOG } from '@/lib/blog';
import { JsonLd } from '@/components/seo/JsonLd';
import { notFound } from 'next/navigation';
import { Clock, User, ArrowLeft, Tag } from 'lucide-react';
import Link from 'next/link';
import { marked } from 'marked';

// Cada artículo se pregenera en el deploy y se vuelve a armar como mucho cada hora
// (ISR). Un artículo publicado después del deploy se genera en su primera visita
// y queda guardado (dynamicParams es true por defecto).
export const revalidate = 3600;

export async function generateStaticParams() {
    try {
        const posts = await getPublishedPosts();
        return posts.map((post) => ({ slug: post.slug }));
    } catch (e) {
        // Si Supabase no responde durante el build, no se rompe el deploy:
        // los artículos se generan en su primera visita.
        console.error('generateStaticParams: no se pudieron listar los posts', e);
        return [];
    }
}

interface PostPageProps {
    params: Promise<{
        slug: string;
    }>;
}

export async function generateMetadata({ params }: PostPageProps) {
    const { slug } = await params;
    const post = await getPostBySlug(slug);
    if (!post) return { title: 'Post no encontrado' };
    const titulo = tituloSinMarca(post.title);

    return {
        title: titulo,
        description: post.meta_description,
        authors: [{ name: AUTOR_DEL_BLOG.nombre, url: AUTOR_DEL_BLOG.pagina }],
        alternates: { canonical: `/blog/${slug}` },
        openGraph: {
            title: titulo,
            description: post.meta_description,
            type: 'article',
            publishedTime: post.published_at ?? undefined,
            modifiedTime: post.updated_at ?? undefined,
            authors: [AUTOR_DEL_BLOG.nombre],
            images: post.featured_image_url ? [post.featured_image_url] : [],
        },
    };
}

export default async function BlogPostPage({ params }: PostPageProps) {
    const { slug } = await params;
    const post = await getPostBySlug(slug);

    if (!post) {
        notFound();
    }

    const titulo = tituloSinMarca(post.title);

    // Convert Markdown to HTML. El título grande de la página ya es el único h1: si el texto
    // trae los suyos (tres artículos empiezan con uno), bajan un nivel.
    const htmlContent = await marked(post.content.replace(/^# /gm, '## '));

    // La ficha del artículo para Google y las IA (schema.org/BlogPosting).
    const base = 'https://www.vakdor.com';
    const articulo = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: titulo,
        description: post.meta_description ?? undefined,
        image: [post.featured_image_url ? new URL(post.featured_image_url, base).toString() : `${base}/logo.png`],
        datePublished: post.published_at ?? undefined,
        dateModified: post.updated_at ?? post.published_at ?? undefined,
        mainEntityOfPage: `${base}/blog/${post.slug}`,
        author: {
            '@type': 'Person',
            name: AUTOR_DEL_BLOG.nombre,
            url: `${base}${AUTOR_DEL_BLOG.pagina}`,
            sameAs: AUTOR_DEL_BLOG.perfiles,
        },
        publisher: {
            '@type': 'Organization',
            name: 'Vakdor',
            logo: { '@type': 'ImageObject', url: `${base}/logo.png` },
        },
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#020617]">
            <JsonLd data={articulo} />
            <Header />

            <main className="flex-1 pt-24 pb-16">
                <div className="max-w-4xl mx-auto px-4">
                    {/* Back link */}
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 text-[#94A3B8] hover:text-[#B87333] mb-8 transition-colors text-sm font-medium"
                    >
                        <ArrowLeft size={16} /> Volver al blog
                    </Link>

                    <article>
                        {/* Post Header */}
                        <div className="mb-10">
                            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest mb-4">
                                <span className="bg-[#B87333]/20 text-[#B87333] px-3 py-1 rounded-full border border-[#B87333]/30">
                                    {post.category}
                                </span>
                                <span className="flex items-center gap-1.5 text-[#94A3B8] normal-case tracking-normal">
                                    <Clock size={14} /> {post.read_time_minutes} min lectura
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-5xl font-black text-[#F8FAFC] leading-tight mb-6">
                                {titulo}
                            </h1>

                            <div className="flex items-center gap-4 py-6 border-y border-[#1E293B] mb-8">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#B87333] to-[#5C3D2E] flex items-center justify-center text-white">
                                    <User size={24} />
                                </div>
                                <div>
                                    <Link href={AUTOR_DEL_BLOG.pagina} rel="author" className="text-sm font-bold text-[#F8FAFC] hover:text-[#B87333] transition-colors">
                                        {AUTOR_DEL_BLOG.nombre}
                                    </Link>
                                    <p className="text-xs text-[#94A3B8]">
                                        {new Date(post.published_at!).toLocaleDateString('es-AR', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Featured Image */}
                        {post.featured_image_url && (
                            <div className="aspect-video w-full rounded-2xl overflow-hidden mb-12 border border-[#1E293B]">
                                <img
                                    src={post.featured_image_url}
                                    alt={titulo}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}

                        {/* Content - Dark Theme Prose */}
                        <div
                            className="prose prose-lg prose-invert max-w-none
                                prose-headings:font-bold prose-headings:text-[#F8FAFC]
                                prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:text-[#B87333] prose-h2:border-b prose-h2:border-[#1E293B] prose-h2:pb-2
                                prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-[#F8FAFC]
                                prose-p:text-[#CBD5E1] prose-p:leading-relaxed prose-p:mb-5
                                prose-strong:text-[#F8FAFC] prose-strong:font-semibold
                                prose-a:text-[#B87333] prose-a:font-medium hover:prose-a:text-[#D4A574] prose-a:underline
                                prose-ul:text-[#CBD5E1] prose-ul:my-4 prose-ul:list-disc prose-ul:pl-6
                                prose-ol:text-[#CBD5E1] prose-ol:my-4 prose-ol:list-decimal prose-ol:pl-6
                                prose-li:text-[#CBD5E1] prose-li:my-2
                                prose-blockquote:border-l-4 prose-blockquote:border-[#B87333] prose-blockquote:bg-[#0F172A] prose-blockquote:px-6 prose-blockquote:py-4 prose-blockquote:rounded-r-xl prose-blockquote:text-[#94A3B8] prose-blockquote:italic prose-blockquote:my-6 prose-blockquote:not-italic
                                prose-table:border-collapse prose-table:w-full prose-table:my-6 prose-table:overflow-hidden prose-table:rounded-xl
                                prose-thead:bg-[#1E293B]
                                prose-th:text-[#F8FAFC] prose-th:font-bold prose-th:px-4 prose-th:py-3 prose-th:text-left prose-th:border prose-th:border-[#334155]
                                prose-td:px-4 prose-td:py-3 prose-td:border prose-td:border-[#334155] prose-td:text-[#CBD5E1]
                                prose-hr:border-[#334155] prose-hr:my-10"
                            dangerouslySetInnerHTML={{ __html: htmlContent }}
                        />

                        {/* Tags */}
                        {post.seo_keywords && post.seo_keywords.length > 0 && (
                            <div className="mt-16 pt-8 border-t border-[#1E293B] flex flex-wrap gap-2">
                                <span className="text-sm font-bold text-[#94A3B8] mr-2 flex items-center gap-1.5">
                                    <Tag size={14} /> Tags:
                                </span>
                                {post.seo_keywords.map((tag) => (
                                    <span
                                        key={tag}
                                        className="text-xs bg-[#1E293B] text-[#94A3B8] px-3 py-1 rounded-full border border-[#334155] hover:border-[#B87333] hover:text-[#B87333] transition-colors"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </article>
                </div>
                <SuscripcionNewsletter fuente="blog-articulo" />
            </main>

            {/* CTA Section */}
            <section className="bg-gradient-to-br from-[#B87333] to-[#5C3D2E] py-16 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                        ¿Te gustaría implementar esto en tu inmobiliaria?
                    </h2>
                    <p className="text-white/80 mb-8 max-w-2xl mx-auto">
                        Ayudamos a inmobiliarias a automatizar sus procesos de venta y captación con IA.
                        Charlá 15 minutos con nosotros para ver cómo podemos ayudarte.
                    </p>
                    <CtaAgendarLink
                        source="blog_post"
                        className="bg-[#020617] hover:bg-black text-white font-bold px-8 py-4 rounded-xl transition-all shadow-lg active:scale-95 inline-block"
                    >
                        Agendar Llamada Estratégica
                    </CtaAgendarLink>
                </div>
            </section>

            <Footer />
        </div>
    );
}
