'use client';

import React, { useState } from 'react';

interface SuscripcionNewsletterProps {
    fuente?: string;
    /** "tarjeta" es el bloque con fondo cobre para el pie de una página; "plano" va dentro de una página propia. */
    variante?: 'tarjeta' | 'plano';
}

export function SuscripcionNewsletter({ fuente = 'web', variante = 'tarjeta' }: SuscripcionNewsletterProps) {
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [consentimiento, setConsentimiento] = useState(false);
    const [estado, setEstado] = useState<'idle' | 'enviando' | 'listo' | 'error'>('idle');
    const [mensaje, setMensaje] = useState('');

    const enviar = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email.includes('@')) {
            setEstado('error');
            setMensaje('Ingresá un email válido.');
            return;
        }
        if (!consentimiento) {
            setEstado('error');
            setMensaje('Tildá la casilla para recibir la newsletter.');
            return;
        }
        setEstado('enviando');
        setMensaje('');
        try {
            const res = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre, email, consentimiento, fuente }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.ok) throw new Error(data.error || 'request_failed');
            setEstado('listo');
            setMensaje(
                data.duplicado
                    ? 'Ya estabas suscripto. Te sigue llegando cada semana.'
                    : 'Casi listo: te mandé un correo para confirmar. Tocá el botón y quedás adentro.'
            );
        } catch {
            setEstado('error');
            setMensaje('No se pudo completar. Probá de nuevo en un momento.');
        }
    };

    const bloqueado = estado === 'enviando' || estado === 'listo';

    const formulario = (
        <form onSubmit={enviar} className="flex flex-col gap-3 max-w-md mx-auto text-left">
            <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Tu nombre"
                autoComplete="given-name"
                disabled={bloqueado}
                className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/25 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50"
            />
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Tu email"
                autoComplete="email"
                required
                disabled={bloqueado}
                className="w-full px-5 py-3 rounded-xl bg-white/10 border border-white/25 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50"
            />
            <label className="flex items-start gap-3 text-sm text-white/80 cursor-pointer select-none py-1">
                <input
                    type="checkbox"
                    checked={consentimiento}
                    onChange={(e) => setConsentimiento(e.target.checked)}
                    disabled={bloqueado}
                    className="mt-0.5 h-5 w-5 flex-shrink-0 accent-[#B87333]"
                />
                <span>Quiero recibir la newsletter semanal de Vakdor. Me puedo dar de baja cuando quiera.</span>
            </label>
            <button
                type="submit"
                disabled={bloqueado}
                className="w-full bg-[#020617] hover:bg-black text-white px-8 py-3.5 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {estado === 'enviando' ? 'Enviando...' : estado === 'listo' ? 'Suscripto' : 'Quiero recibirla'}
            </button>
            {mensaje && (
                <p role="status" className={`text-sm ${estado === 'error' ? 'text-red-200' : 'text-white/90'}`}>
                    {mensaje}
                </p>
            )}
        </form>
    );

    if (variante === 'plano') return formulario;

    return (
        <section className="py-16 px-4">
            <div className="max-w-4xl mx-auto">
                <div className="text-center p-8 md:p-12 bg-gradient-to-br from-[#B87333] to-[#5C3D2E] rounded-3xl shadow-xl overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
                    <div className="relative z-10">
                        <p className="text-white/80 text-sm font-semibold uppercase tracking-wider mb-3">Newsletter semanal</p>
                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">Inmobiliaria sin dependencia</h3>
                        <p className="text-white/85 mb-8 max-w-xl mx-auto text-lg">
                            Cada semana, una fuga real de una inmobiliaria y cómo cerrarla. Para directores que quieren que su
                            inmobiliaria no dependa de que alguien se acuerde.
                        </p>
                        {formulario}
                    </div>
                </div>
            </div>
        </section>
    );
}
