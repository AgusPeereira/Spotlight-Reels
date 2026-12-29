// ============================================================
// CONFIGURACIÓN DE LA WEB
// Este es el único archivo que tenés que editar para cambiar
// links, precios, paquetes, videos de ejemplo y tu foto.
// ============================================================

export type PackId = 'starter' | 'pro' | 'elite';

export type Pack = {
  id: PackId;
  name: string; // tiene que ser igual a la opción de "Package" del Google Form
  price: number; // en USD, sin símbolo
  outcome: string; // la frase de resultado que va debajo del precio
  includes: string[]; // cada ítem es una línea de la lista
  delivery: string;
  badge?: string; // ej. "MOST POPULAR"; dejalo vacío o borralo si no lleva
  featured?: boolean; // true = tarjeta destacada
  hypeCut?: boolean; // true = incluye Hype Cut: en el pedido se pregunta por el estilo
  // Link de pago de PayPal. Si lo dejás vacío (''), el botón de pago
  // cambia solo a "Request a PayPal invoice" (Plan B por email).
  paypalUrl: string;
  // Precio y link de PayPal mientras dura la promo (ver "promo" más abajo)
  promoPrice?: number;
  promoPaypalUrl?: string;
};

export type Example = {
  youtubeId: string; // el link del video de YouTube, o solo su ID (lo que va después de "youtu.be/")
  title: string; // ej. "Martina R. · Class of 2027"
  position: string; // ej. "Center back"
  // 'hype' = video vertical (Shorts/Reels): se muestra en formato de celular.
  // 'recruiting' = video horizontal para entrenadores.
  cut: 'recruiting' | 'hype';
};

// URL pública de la web. Cambiala cuando la publiques en Vercel
// (o cuando tengas dominio propio). Se usa para la imagen al compartir
// y para la página de regreso de PayPal.
const siteUrl = 'https://spotlight-reels.vercel.app';

export const site = {
  name: 'Spotlight Reels',
  url: siteUrl,

  // Página a la que PayPal trae al cliente después de pagar ("Payment received").
  // Va en PayPal, en cada uno de los 3 links: pestaña Confirmation → Auto-return.
  paymentReceivedUrl: `${siteUrl}/payment-received`,

  // Link directo al Google Form. En /thank-you queda como respaldo para quien
  // pagó sin completar sus datos en la web. Vacío = "We'll email you the order form".
  orderFormUrl: 'https://forms.gle/RcXCgvcfkMR6ntLv8',

  // Pedido por etapas (/order/...): la web manda las respuestas a este Google Form.
  // IMPORTANTE: las opciones tienen que ser IGUALES a las del formulario. Si cambiás
  // algo acá o en Google, ejecutá "npm run check-form" para ver si siguen coincidiendo.
  orderForm: {
    sendUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLScORmRTUf8WRFuL-U7hpNIG0zmE5JsxStFJRG0gpaSzes5vhA/formResponse',

    // Opciones que se muestran en la web. "Other" abre un campo para escribir
    // (en Google tiene que ser la opción "Otro", la que deja escribir)
    feet: ['Right', 'Left', 'Both'],
    leagues: ['ECNL', 'MLS NEXT', 'Girls Academy', 'High school', 'Other'],
    levels: ['College', 'Semi-professional', 'Professional'],
    gradYears: ['2027', '2028', '2029', '2030', '2031', 'Other'],
    portfolio: [
      'Yes, Spotlight Reels can share the videos on its Instagram and website',
      'No, keep them private',
    ],
    agreement:
      "I am the player, or the player's parent or legal guardian if the player is under 18, and I agree to the Terms of Service and the Privacy Policy, including the transfer of my data to service providers outside Uruguay.",
    rights: "I confirm I have the right to use the footage and photos I'm sending.",

    // Número interno de cada pregunta en Google (cambia solo si borrás la pregunta)
    fields: {
      buyerName: 1355929518,
      pack: 1506116322,
      payment: 1263714775, // "PayPal transaction ID": la web pone acá el número de pedido
      playerName: 2102076852,
      positions: 259399653,
      foot: 959588936,
      height: 1977227949,
      club: 1498678620,
      leagues: 1670505365,
      level: 178018320,
      gradYear: 189784470,
      highSchool: 61651829,
      gpa: 309545423,
      testScore: 1214150713,
      cardEmail: 1480489307,
      cardPhone: 1350251612,
      cardInstagram: 410526209,
      footage: 143684422,
      jerseys: 1387680423,
      plays: 47856469,
      photos: 2065175578,
      deadline: 921950657,
      style: 116403688,
      under18: 1744056839,
      guardian: 524928076,
      agreement: 1353476675,
      portfolio: 457151672,
      rights: 1689796066,
    },
  },

  email: 'spotlightreels0108@gmail.com',

  instagram: {
    handle: '@spotlightreels.us',
    url: 'https://www.instagram.com/spotlightreels.us/',
    dmUrl: 'https://ig.me/m/spotlightreels.us', // abre directo los mensajes
  },

  // Promo por tiempo limitado: muestra la cuenta regresiva y los precios rebajados.
  // Se prende cuando los 3 paquetes tienen promoPrice y promoPaypalUrl, y se apaga
  // sola en la fecha "ends". Para cortarla antes, poné una fecha que ya pasó.
  promo: {
    text: '10% off',
    ends: '2027-01-15T23:59:59-05:00', // -05:00 = hora de Nueva York en invierno (en verano, -04:00)
  },

  packs: [
    {
      id: 'starter',
      name: 'Starter',
      price: 97,
      outcome: "Get on coaches' radar.",
      includes: [
        'Recruiting Cut (2–3 min, up to 20 clips)',
        'Player card',
        '1 round of edits',
      ],
      delivery: '48 hours',
      paypalUrl: 'https://www.paypal.com/ncp/payment/SLLWFE5VKV3KJ',
      promoPrice: 87,
      promoPaypalUrl: 'https://www.paypal.com/ncp/payment/RS6UQCML9MHFL',
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 147,
      outcome: 'Get recruited, and look the part online.',
      includes: [
        'Recruiting Cut (3–5 min, up to 40 clips)',
        'Hype Cut for social',
        'Player graphic',
        '2 rounds of edits',
      ],
      delivery: '48 hours',
      badge: 'MOST POPULAR',
      featured: true,
      hypeCut: true,
      paypalUrl: 'https://www.paypal.com/ncp/payment/TA88KR9S9P92E',
      promoPrice: 132,
      promoPaypalUrl: 'https://www.paypal.com/ncp/payment/8AZZHSC2KWS92',
    },
    {
      id: 'elite',
      name: 'Elite',
      price: 247,
      outcome: 'For players with full games to show.',
      includes: [
        'Everything in Pro',
        'We pick your plays from 2–3 full games',
        '3 extra social clips',
      ],
      delivery: '7 days',
      hypeCut: true,
      paypalUrl: 'https://www.paypal.com/ncp/payment/UJLYZ5P856NWL',
      promoPrice: 222,
      promoPaypalUrl: 'https://www.paypal.com/ncp/payment/834P6GN3E2KYU',
    },
  ] as Pack[],

  // Videos de ejemplo (YouTube "no listados", con permiso del jugador).
  // Mientras la lista esté vacía, la sección "See it in action" no se muestra.
  // Ejemplo:
  // { youtubeId: 'https://youtu.be/XXXXXXXXXXX', title: 'Martina R. · Class of 2027', position: 'Center back', cut: 'recruiting' },
  // Para un Hype Cut vertical (Shorts) usá cut: 'hype'.
  examples: [
    {
      youtubeId: 'https://youtu.be/A24YnONPRVo',
      title: 'Luciano Lombardo · Class of 2027',
      position: 'Goalkeeper · Doral Soccer ECNL',
      cut: 'recruiting',
    },
    {
      youtubeId: 'https://youtube.com/shorts/YaqiuH-nLes',
      title: 'Luciano Lombardo · Class of 2027',
      position: 'Goalkeeper · Doral Soccer ECNL',
      cut: 'hype',
    },
  ] as Example[],

  founder: {
    name: 'Guillermo',
    // Tu foto: guardala en web/public/ (ej. web/public/guillermo.jpg)
    // y escribí acá '/guillermo.jpg'. Vacío = se muestra el isotipo.
    photo: '',
  },

  // Datos que aparecen en las páginas legales (Terms, Privacy, Refunds, Cookies, Media Release).
  // Si abrís una empresa o el contador te sugiere otro nombre legal, cambialo acá.
  legal: {
    operator: 'Guillermo Pereira Letrizón',
    location: 'Salto, Uruguay',
    updated: 'December 28, 2026', // cambiá la fecha cada vez que edites una política
  },

  // Aviso en las páginas legales de que los textos están en revisión.
  // true = se muestra arriba de cada política.
  showLegalDraftNotice: false,
};

// Busca un paquete por su id (devuelve undefined si no existe)
export function getPack(id: string | undefined | null): Pack | undefined {
  return site.packs.find((p) => p.id === id);
}
