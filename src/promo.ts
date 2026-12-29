import { useEffect, useState } from 'react';
import { site, type Pack } from './config/site';

// Promoción por tiempo limitado. Los datos (precios, links y fecha de fin) están en site.ts.
// Se apaga sola: al llegar la fecha, la web vuelve a los precios y links normales.

const endsAt = () => new Date(site.promo.ends).getTime();

export const timeLeft = () => Math.max(0, endsAt() - Date.now());

// Solo se activa si TODOS los paquetes tienen precio y link de promo:
// así nunca se muestra un precio distinto del que cobra PayPal
export const isPromoOn = () =>
  timeLeft() > 0 && site.packs.every((p) => p.promoPrice && p.promoPaypalUrl);

// Dice si la promo está activa, y avisa en el momento en que termina
export function usePromo() {
  const [on, setOn] = useState(isPromoOn);
  useEffect(() => {
    if (!on) return;
    const timer = setInterval(() => setOn(isPromoOn()), 1000);
    return () => clearInterval(timer);
  }, [on]);
  return on;
}

// Precio y link de pago que corresponden, con o sin promo
export function getOffer(pack: Pack, promo: boolean) {
  return promo && pack.promoPrice && pack.promoPaypalUrl
    ? { price: pack.promoPrice, paypalUrl: pack.promoPaypalUrl, regularPrice: pack.price }
    : { price: pack.price, paypalUrl: pack.paypalUrl, regularPrice: null };
}

// Fecha de fin para mostrar, en hora de Nueva York: "January 15, 11:59 PM ET"
export function promoEndText() {
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', ...options }).format(endsAt());
  return `${part({ month: 'long', day: 'numeric' })}, ${part({ hour: 'numeric', minute: '2-digit' })} ET`;
}
