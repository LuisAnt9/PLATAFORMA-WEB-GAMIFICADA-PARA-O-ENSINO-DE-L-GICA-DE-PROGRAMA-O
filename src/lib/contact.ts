/** E-mail de suporte (opcional). Defina NEXT_PUBLIC_CONTATO_EMAIL na Vercel; sem ele, a ajuda manda falar com o professor. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTATO_EMAIL?.trim() || "";
