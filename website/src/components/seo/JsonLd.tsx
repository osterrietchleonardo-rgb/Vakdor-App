import React from 'react';

/**
 * Renderiza un bloque de datos estructurados (schema.org) en formato JSON-LD.
 * Sirve tanto para SEO (resultados enriquecidos de Google) como para GEO
 * (que ChatGPT, Perplexity y Gemini entiendan y citen el sitio).
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
    return (
        <script
            type="application/ld+json"
            // El contenido es propio (no viene del usuario). Igual se escapa "<": los títulos del blog
            // vienen de la base, y un "</script>" adentro cerraría el bloque antes de tiempo.
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
        />
    );
}
