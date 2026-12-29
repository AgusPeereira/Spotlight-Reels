// Compara site.ts con el Google Form publicado: preguntas, opciones y obligatorias.
// Uso: npm run check-form. Solo lee el formulario, no manda ningún pedido.
import { site } from '../src/config/site.ts';

const { sendUrl, fields, ...options } = site.orderForm;
const html = await (await fetch(sendUrl.replace('formResponse', 'viewform'))).text();
const raw = html.match(/FB_PUBLIC_LOAD_DATA_ = ([\s\S]*?);<\/script>/);
if (!raw) throw new Error('No pude leer el formulario. ¿Está publicado?');

// Cada pregunta de Google: título, número interno, opciones y si es obligatoria
const questions = JSON.parse(raw[1])[1][1].flatMap((q: any[]) =>
  (q[4] ?? []).map((e: any[]) => ({
    title: q[1].trim(),
    id: e[0],
    // o[4] = 1 es el "Otro" de Google que deja escribir: en la web es "Other"
    options: (e[1] ?? []).map((o: any[]) => (o[4] === 1 ? 'Other' : o[0] === 'Other' ? 'Other (fija, no deja escribir)' : o[0])),
    required: e[2] === 1,
  })),
);

// Qué opciones manda la web en cada pregunta
const sent: Record<string, string[]> = {
  pack: site.packs.map((p) => p.name),
  foot: options.feet,
  leagues: options.leagues,
  level: options.levels,
  gradYear: options.gradYears,
  under18: ['Yes', 'No'],
  portfolio: options.portfolio,
  agreement: [options.agreement],
  rights: [options.rights],
};
// Preguntas que la web deja vacías en algunos pedidos: en Google no pueden ser obligatorias
const optional = ['height', 'highSchool', 'gpa', 'testScore', 'plays', 'deadline', 'style', 'guardian'];

const problems: string[] = [];
for (const [name, id] of Object.entries(fields)) {
  const q = questions.find((x: any) => x.id === id);
  if (!q) {
    problems.push(`Falta en Google la pregunta "${name}" (${id}).`);
    continue;
  }
  for (const o of sent[name] ?? []) {
    if (!q.options.includes(o)) problems.push(`"${q.title}": Google no tiene la opción "${o}".`);
  }
  if (q.required && optional.includes(name)) problems.push(`"${q.title}" es obligatoria en Google, pero la web la deja vacía a veces.`);
}
const known = Object.values(fields) as number[];
for (const q of questions) {
  if (q.required && !known.includes(q.id)) problems.push(`"${q.title}" es obligatoria en Google y la web no la pregunta.`);
}

if (problems.length) {
  console.error('✗ La web y el formulario NO coinciden. Los pedidos se pueden perder:\n- ' + problems.join('\n- '));
  process.exitCode = 1;
} else {
  console.log(`✓ La web y el formulario coinciden (${known.length} preguntas).`);
}
