import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Grupo 'Newsletter: Inmobiliaria sin dependencia' en MailerLite (creado el 12/11/2026).
// Solo entra gente que se suscribió por su cuenta: los contactos en frío del pipeline
// van a 'Pipeline Outbound' y NO reciben la newsletter.
const GRUPO_NEWSLETTER = '203974233423873511';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email || '').toLowerCase().trim();
    const nombre = String(body?.nombre || '').trim().slice(0, 80);
    const fuente = String(body?.fuente || 'web').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || 'web';

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ ok: false, error: 'invalid_email' }, { status: 422 });
    }
    // El consentimiento es explícito: sin la casilla tildada no se suscribe a nadie.
    if (body?.consentimiento !== true) {
      return NextResponse.json({ ok: false, error: 'sin_consentimiento' }, { status: 422 });
    }

    const mailerliteKey = process.env.MAILERLITE_API_KEY;
    if (!mailerliteKey) {
      console.error('[newsletter] falta MAILERLITE_API_KEY');
      return NextResponse.json({ ok: false, error: 'config' }, { status: 500 });
    }

    const res = await fetch('https://connect.mailerlite.com/api/subscribers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${mailerliteKey}`,
      },
      body: JSON.stringify({
        email,
        fields: {
          ...(nombre ? { name: nombre } : {}),
          fuente_del_lead: `newsletter:${fuente}`,
        },
        groups: [GRUPO_NEWSLETTER],
      }),
    });

    if (!res.ok) {
      const detalle = await res.text().catch(() => '');
      console.error('[newsletter] MailerLite respondió', res.status, detalle.slice(0, 300));
      return NextResponse.json({ ok: false, error: 'mailerlite' }, { status: 502 });
    }

    // MailerLite responde 201 si el suscriptor es nuevo y 200 si ya existía (lo suma al grupo igual).
    const duplicado = res.status === 200;

    try {
      await (supabase as any)
        .from('newsletter_subscribers')
        .insert([{ email, source: `newsletter-${fuente}` }]);
    } catch {
      // Duplicado u otra falla: MailerLite ya lo tiene, que es lo que importa.
    }

    return NextResponse.json({ ok: true, duplicado });
  } catch (e) {
    console.error('[newsletter] error:', e);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}
