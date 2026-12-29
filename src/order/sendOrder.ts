import { site, type Pack } from '../config/site';
import { OTHER, type OrderData } from './orderData';

// Deja los links en una sola línea y les agrega "https://" si falta
function cleanLinks(text: string) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => (/https?:\/\//i.test(line) ? line : `https://${line}`))
    .join(' | ');
}

// Arma las respuestas con el formato que espera el Google Form
export function buildAnswers(d: OrderData, pack: Pack, orderNumber: string, price: number) {
  const f = site.orderForm.fields;
  const answers = new URLSearchParams();
  const add = (field: number, value: string) => {
    if (value.trim()) answers.append(`entry.${field}`, value.trim());
  };
  // "Other" se manda como espera Google: la marca de "Otro" más el texto que escribió
  const addChoice = (field: number, option: string, otherText: string) => {
    if (option !== OTHER) return add(field, option);
    answers.append(`entry.${field}`, '__other_option__');
    answers.append(`entry.${field}.other_option_response`, otherText.trim());
  };
  const isCollege = d.level === 'College';

  answers.append('emailAddress', d.buyerEmail.trim());
  add(f.buyerName, d.buyerName);
  add(f.pack, pack.name);
  // La planilla saca de acá el precio que se cobró (con o sin promo)
  add(f.payment, `Order ${orderNumber} · $${price} (paid after the form)`);

  add(f.playerName, d.playerName);
  add(f.positions, d.positions);
  add(f.foot, d.foot);
  add(f.height, d.height);
  add(f.club, d.club);
  d.leagues.forEach((league) => addChoice(f.leagues, league, d.leagueOther));

  add(f.level, d.level);
  if (isCollege) {
    addChoice(f.gradYear, d.gradYear, d.gradYearOther);
    add(f.highSchool, d.highSchool);
    add(f.gpa, d.gpa);
    add(f.testScore, d.testScore);
  }
  add(f.cardEmail, d.cardEmail);
  add(f.cardPhone, d.cardPhone);
  add(f.cardInstagram, d.cardInstagram);

  add(f.footage, cleanLinks(d.footage));
  add(f.jerseys, d.jerseys);
  add(f.plays, d.plays);
  add(f.photos, cleanLinks(d.photos));
  if (d.deadline) {
    const [year, month, day] = d.deadline.split('-');
    answers.append(`entry.${f.deadline}_year`, year);
    answers.append(`entry.${f.deadline}_month`, String(Number(month)));
    answers.append(`entry.${f.deadline}_day`, String(Number(day)));
  }
  if (pack.hypeCut) add(f.style, d.style);

  add(f.under18, d.under18);
  if (d.under18 === 'Yes') add(f.guardian, d.guardian);
  add(f.agreement, site.orderForm.agreement);
  add(f.portfolio, d.portfolio);
  add(f.rights, site.orderForm.rights);

  // Secciones del Google Form que "recorrió" el cliente (la 2 es la de College)
  answers.append('fvv', '1');
  answers.append('pageHistory', isCollege ? '0,1,2,3,4,5' : '0,1,3,4,5');
  return answers;
}

// Manda el pedido al Google Form. Falla (y avisamos al cliente) si no hay conexión.
// Google no deja leer su respuesta desde otra web ("no-cors"): por eso la web valida
// todo antes de mandar, y existe `npm run check-form`.
export async function sendOrder(d: OrderData, pack: Pack, orderNumber: string, price: number) {
  const answers = buildAnswers(d, pack, orderNumber, price);

  // Con `npm run dev` no se manda nada, así las pruebas no ensucian tu planilla
  if (import.meta.env.DEV) {
    console.info('[dev] Pedido NO enviado. Respuestas:', Object.fromEntries(answers));
    return;
  }
  await fetch(site.orderForm.sendUrl, { method: 'POST', mode: 'no-cors', body: answers });
}
