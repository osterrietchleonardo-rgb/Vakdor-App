import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ParticleField } from '@/components/effects/ParticleField';
import { SuscripcionNewsletter } from '@/components/SuscripcionNewsletter';

export const metadata: Metadata = {
    title: 'Newsletter: Inmobiliaria sin dependencia',
    description:
        'Cada semana, una fuga real de una inmobiliaria y cómo cerrarla. Para directores con equipo de asesores que quieren dejar de depender de que alguien se acuerde.',
    alternates: { canonical: '/newsletter' },
};

const QUE_RECIBIS = [
    {
        titulo: 'Una fuga real por semana',
        texto: 'Dónde se pierden las consultas, los dueños y los asesores en una inmobiliaria, con números medidos y no con teoría.',
    },
    {
        titulo: 'Cómo cerrarla',
        texto: 'Qué cambiar en tu operación para que no vuelva a pasar, aunque no uses ninguna herramienta nueva.',
    },
    {
        titulo: 'Lo que voy aprendiendo',
        texto: 'Lo que veo construyendo sistemas para inmobiliarias que trabajan con Tokko: lo que funciona y lo que no.',
    },
];

export default async function NewsletterPage({
    searchParams,
}: {
    searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
    const params = await searchParams;
    // ?f=linkedin (o utm_source) dice de dónde vino cada suscriptor; queda en MailerLite.
    const crudo = params.f ?? params.utm_source;
    const fuente = (Array.isArray(crudo) ? crudo[0] : crudo) || 'web';

    return (
        <div className="min-h-screen flex flex-col bg-[#020617] relative">
            <ParticleField />
            <Header />

            <main className="flex-1 relative z-10">
                <section className="pt-32 pb-12 px-4">
                    <div className="max-w-3xl mx-auto text-center">
                        <p className="font-accent text-[#B87333] text-lg mb-4">Newsletter semanal</p>
                        <h1 className="text-3xl md:text-5xl font-extrabold text-[#F8FAFC] mb-6">
                            Inmobiliaria <span className="text-gradient-copper">sin dependencia</span>
                        </h1>
                        <p className="text-lg md:text-xl text-[#94A3B8]">
                            Tu inmobiliaria funciona porque alguien se acuerda. De contestar la consulta de las 22:47, de
                            hacer el seguimiento, de llamar al dueño que dijo &quot;lo pienso&quot;. Cada semana te cuento
                            una de esas fugas y cómo cerrarla.
                        </p>
                    </div>
                </section>

                <section className="pb-12 px-4">
                    <div className="max-w-xl mx-auto p-6 md:p-10 bg-gradient-to-br from-[#B87333] to-[#5C3D2E] rounded-3xl shadow-xl">
                        <SuscripcionNewsletter fuente={fuente} variante="plano" />
                    </div>
                </section>

                <section className="py-12 px-4">
                    <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-3">
                        {QUE_RECIBIS.map((item) => (
                            <div key={item.titulo} className="kinetic-card p-6 rounded-2xl">
                                <h2 className="text-lg font-bold text-[#F8FAFC] mb-2">{item.titulo}</h2>
                                <p className="text-[#CBD5E1] leading-relaxed">{item.texto}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="pb-24 px-4">
                    <div className="max-w-3xl mx-auto kinetic-card p-6 md:p-8 rounded-2xl">
                        <p className="text-[#CBD5E1] leading-relaxed">
                            La escribo yo, Leonardo Osterrietch. Construyo PRISMA, un equipo de agentes de IA que trabaja
                            sobre el CRM de la inmobiliaria. En una inmobiliaria real, en 30 días, la primera respuesta bajó
                            a 75 segundos y la espera hasta que un asesor tomaba a un cliente pasó de 238 horas a 4,6. De eso
                            escribo: de lo que pasa de verdad.
                        </p>
                        <p className="text-[#94A3B8] text-sm mt-4">
                            Para directores con equipo de asesores. Un correo por semana. Te das de baja con un clic.
                        </p>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
