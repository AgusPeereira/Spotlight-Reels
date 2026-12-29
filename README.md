# Web de Spotlight Reels

Vite + React + TypeScript. Sin backend: los pagos los procesa PayPal y los datos de cada pedido se completan en la web, por etapas, y se mandan al Google Form.

## Verla en tu computadora

```bash
npm install
npm run dev
```

Abrí el link que aparece (`http://localhost:5173`). Para verla en el celular, conectalo al mismo wifi y abrí el link que dice `Network:`.

## Qué archivo editar

| Quiero cambiar… | Archivo |
| --- | --- |
| Precios, paquetes, links de PayPal, Google Form, email, Instagram, videos de ejemplo, tu foto | `src/config/site.ts` (es el único que vas a tocar seguido) |
| Textos de una sección de la Home | `src/sections/<Sección>.tsx` (ej. `Faq.tsx`, `Packages.tsx`) |
| Página de pago / gracias | `src/pages/Order.tsx`, `src/pages/ThankYou.tsx` |
| Textos legales | `src/pages/Terms.tsx`, `Privacy.tsx`, `Refunds.tsx` |
| Colores, tipografías, espacios | `src/styles/tokens.css` |

## Hacer una promo por tiempo limitado

1. En PayPal, creá un link de pago por paquete con el precio rebajado y activá **Auto-return** (pestaña Confirmation) hacia `https://spotlight-reels.vercel.app/payment-received`.
2. En `site.ts`, poné en cada paquete su `promoPrice` y `promoPaypalUrl`, y en `promo` el texto y la fecha de fin.
3. Al publicarlo aparecen la cuenta regresiva y los precios rebajados. En la fecha de fin, la web vuelve sola a los precios y links normales.

Si falta el link de algún paquete, la promo no se muestra. Para verla en tu computadora: `?data=promo`.

## Agregar videos de ejemplo

1. Subí el video a YouTube como **No listado** (con permiso del jugador y de su familia).
2. En `site.ts`, dentro de `examples`, agregá una línea por video:

```ts
examples: [
  { youtubeId: 'https://youtu.be/XXXXXXXXXXX', title: 'Martina R. · Class of 2027', position: 'Center back', cut: 'recruiting' },
],
```

Podés pegar el link completo o solo el ID. Cuando haya al menos un video, la sección "See it in action" aparece sola.

## Agregar tu foto

1. Guardala en `public/` (por ejemplo `public/guillermo.jpg`, vertical, de unos 800×1000 px).
2. En `site.ts`: `founder: { name: 'Guillermo', photo: '/guillermo.jpg' }`.

Si la ruta está mal escrita, la web muestra el isotipo en su lugar, así que nunca vas a ver una imagen rota.

## Probar el camino de compra sin pagar

1. Home → **Packages** → **Order Pro**.
2. Completá las etapas **Player → Video → Footage → Permissions**. Si falta algo, **Continue** te marca qué.
3. En **Payment**, revisá el resumen, marcá la casilla y tocá **Pay $147 with PayPal**: se abre PayPal con el monto correcto. **No pagues**: volvé atrás.
4. Tenés que ver tu número de pedido (ej. `SR-7K2FP`) y el botón para pagar.

Con `npm run dev` el pedido **no se manda** a Google (las respuestas aparecen en la consola del navegador). En la web publicada sí se manda: vas a ver una fila nueva en tu planilla.

### Si cambiás el Google Form

La web manda las respuestas a tu formulario, así que las preguntas y las opciones tienen que coincidir con `orderForm` en `site.ts`. Después de cualquier cambio, en Google o en `site.ts`, ejecutá:

```bash
npm run check-form
```

Si dice que no coinciden, arreglalo antes de recibir pedidos: Google rechaza los que no coinciden **sin avisarle a la web**, y se pierden.

### Archivos de la compra

| Qué | Archivo |
| --- | --- |
| La página y el paso de una etapa a otra | `src/pages/Order.tsx` |
| Las preguntas de cada etapa | `src/order/steps.tsx` |
| El repaso y el pago | `src/order/PaymentStep.tsx` |
| Qué es obligatorio y los mensajes de error | `src/order/orderData.ts` |
| El envío al Google Form | `src/order/sendOrder.ts` |

### Datos de prueba (solo con `npm run dev`)

Abajo al centro aparece un selector **Demo data / Worst case / No links / One**:

- **Worst case**: nombres largos, precio de 4 cifras, foto con ruta equivocada, videos de ejemplo y sin formulario.
- **No links**: todos los links de PayPal y el formulario vacíos, para ver el **Plan B** (factura por email).
- **One**: un solo paquete y un solo video.

Ese selector no aparece en la web publicada.

## Publicar en Vercel (gratis)

1. Creá una cuenta en [github.com](https://github.com) y un repositorio nuevo, **privado**, llamado `spotlight-reels-web` (sin README).
2. En la terminal, dentro de esta carpeta (`web`):

   ```bash
   git init
   git add .
   git commit -m "Primera versión de la web"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/spotlight-reels-web.git
   git push -u origin main
   ```

3. Entrá a [vercel.com](https://vercel.com) → **Sign up with GitHub**.
4. **Add New… → Project** → elegí `spotlight-reels-web` → **Import**. Vercel detecta Vite solo: no cambies nada → **Deploy**.
5. Cuando termine, copiá la dirección que te da (ej. `https://spotlight-reels-web.vercel.app`).
6. En `src/config/site.ts`, cambiá `siteUrl` por esa dirección y subí el cambio:

   ```bash
   git add .
   git commit -m "URL real"
   git push
   ```

   Vercel vuelve a publicar solo en cada `git push`.
7. En PayPal, editá cada uno de los 3 links de pago: pestaña **Confirmation** → activá **Auto-return** → `https://TU-DIRECCION/payment-received`.
8. Probá el link compartiéndolo por WhatsApp: tiene que aparecer la imagen de la marca.

## Páginas legales

Los textos salen de tu documento "Spotlight Reels: políticas legales de la web":

| Página | Archivo |
| --- | --- |
| `/terms` Terms of Service | `src/pages/Terms.tsx` |
| `/refunds` Refund Policy | `src/pages/Refunds.tsx` |
| `/privacy` Privacy Policy | `src/pages/Privacy.tsx` |
| `/cookies` Cookie Policy | `src/pages/Cookies.tsx` |
| `/media-release` Media Release | `src/pages/MediaRelease.tsx` |

El nombre del responsable, la ciudad y la fecha de "Last updated" están en `site.ts`, dentro de `legal`. Si editás una política, actualizá esa fecha.

**Cookies:** la web no usa cookies de seguimiento (fuentes alojadas en la propia web, YouTube en modo privacidad y sin analítica), así que no necesita banner. Si algún día agregás Google Analytics o el píxel de Meta, hay que sumar el banner (el texto está en tu documento) y actualizar `Cookies.tsx`.

## Pendientes

- Armar el registro de compras: seguí `../registro/COMO-ARMAR-EL-REGISTRO.md` (planilla y script).
- Preguntarle al contador por la inscripción en la URCDP y si el nombre legal está bien.
- Hacer revisar los textos legales por un abogado cuando el negocio crezca.
- Opcional: tu foto y, más adelante, un email con dominio propio.
