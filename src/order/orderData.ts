import type { Pack } from '../config/site';

// Opción que abre un campo para escribir la respuesta
export const OTHER = 'Other';

// Todo lo que completa el cliente. Vive solo en memoria mientras la página está
// abierta: la web no lo guarda en ningún lado.
export const emptyOrder = {
  // 1. Player
  playerName: '',
  positions: '',
  foot: '',
  height: '',
  club: '',
  leagues: [] as string[],
  leagueOther: '', // lo que escribe si elige "Other"
  // 2. Video
  level: '',
  gradYear: '', // solo College, igual que los cuatro que siguen
  gradYearOther: '',
  highSchool: '',
  gpa: '',
  testScore: '',
  cardEmail: '',
  cardPhone: '',
  cardInstagram: '',
  // 3. Footage
  footage: '',
  jerseys: '',
  plays: '',
  photos: '',
  linksOpen: false, // confirma que sus links abren para cualquiera
  deadline: '',
  style: '', // solo paquetes con Hype Cut
  // 4. Permissions
  buyerName: '',
  buyerEmail: '',
  under18: '',
  guardian: '',
  agreement: false,
  portfolio: '',
  rights: false,
};

export type OrderData = typeof emptyOrder;
export type OrderErrors = Partial<Record<keyof OrderData, string>>;

export const stepNames = ['Player', 'Video', 'Footage', 'Permissions', 'Payment'];

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
const hasLink = (v: string) => /[^\s.]+\.[^\s.]{2,}/.test(v);

// Revisa una etapa y devuelve los errores (en el orden en que se ven en pantalla)
export function validateStep(step: number, d: OrderData): OrderErrors {
  const e: OrderErrors = {};
  const need = (key: keyof OrderData, message: string) => {
    const value = d[key];
    const filled = typeof value === 'string' ? value.trim() : Array.isArray(value) ? value.length : value;
    if (!filled) e[key] = message;
  };

  if (step === 0) {
    need('playerName', 'Enter the player’s full name.');
    need('positions', 'Enter at least one position.');
    need('foot', 'Choose the dominant foot.');
    need('club', 'Enter the current club or team.');
    need('leagues', 'Choose at least one.');
    if (d.leagues.includes(OTHER)) need('leagueOther', 'Enter the league or level.');
  }
  if (step === 1) {
    need('level', 'Choose a level.');
    if (d.level === 'College') {
      need('gradYear', 'Choose the graduation year.');
      if (d.gradYear === OTHER && !/^\d{4}$/.test(d.gradYearOther.trim())) {
        e.gradYearOther = 'Enter the year with 4 digits, like 2032.';
      }
    }
    if (!isEmail(d.cardEmail)) e.cardEmail = 'Enter an email, like name@example.com.';
    if (d.cardPhone.replace(/\D/g, '').length < 7) e.cardPhone = 'Enter a phone number, with area code.';
    need('cardInstagram', 'Enter the player’s Instagram. If there isn’t one, write “none”.');
  }
  if (step === 2) {
    if (!hasLink(d.footage)) e.footage = 'Paste at least one link to the footage.';
    need('jerseys', 'Tell us the number and color, so we follow the right player.');
    if (!hasLink(d.photos)) e.photos = 'Paste a link to the photos.';
    need('linksOpen', 'Make sure your links open, then check this box.');
  }
  if (step === 3) {
    need('buyerName', 'Enter your full name.');
    if (!isEmail(d.buyerEmail)) e.buyerEmail = 'Enter an email, like name@example.com.';
    need('under18', 'Choose yes or no.');
    if (d.under18 === 'Yes') need('guardian', 'Enter the parent or guardian’s full name.');
    need('portfolio', 'Choose one. Either answer is fine.');
    need('agreement', 'Check the box to continue.');
    need('rights', 'Check the box to continue.');
  }
  return e;
}

// Número de pedido corto y fácil de leer (sin 0/O ni 1/I), ej. "SR-7K2FP"
export function newOrderNumber() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const random = crypto.getRandomValues(new Uint8Array(5));
  return 'SR-' + Array.from(random, (n) => letters[n % letters.length]).join('');
}

// ----- Pedido ya enviado -----
// La pestaña recuerda solo el número, el paquete, si volvió de pagar y si pidió con la
// promo (ningún dato personal), para que
// el cliente pueda volver de PayPal sin completar todo otra vez.
const KEY = 'sr-order';
export type SentOrder = { number: string; pack: Pack['id']; paid?: boolean; promo?: boolean };

export function saveSentOrder(order: SentOrder) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(order));
  } catch {
    // navegador sin almacenamiento: la compra sigue igual
  }
}
export function readSentOrder(): SentOrder | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}
export function clearSentOrder() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // nada que borrar
  }
}
