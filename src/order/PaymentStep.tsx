import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router';
import { site, type Pack } from '../config/site';
import { getOffer } from '../promo';
import { newOrderNumber, OTHER, saveSentOrder, type OrderData, type SentOrder } from './orderData';
import { sendOrder } from './sendOrder';
import { Check } from './fields';
import styles from './Order.module.css';

type Props = {
  data: OrderData;
  pack: Pack;
  promo: boolean;
  goTo: (step: number) => void;
  isComplete: () => boolean; // revisa todas las etapas antes de mandar
  onSent: (order: SentOrder) => void;
};

// Última etapa: repasar, aceptar la política de reembolsos y pagar.
// Al tocar "Pay" se manda el pedido al Google Form y después se abre PayPal.
export default function PaymentStep({ data, pack, promo, goTo, isComplete, onSent }: Props) {
  const { price, paypalUrl } = getOffer(pack, promo);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  // El número se mantiene si hay que reintentar, para no duplicar el pedido
  const [orderNumber] = useState(newOrderNumber);

  const gradYear = data.gradYear === OTHER ? data.gradYearOther : data.gradYear;
  const review = [
    { step: 0, title: 'Player', lines: [data.playerName, data.positions, data.club] },
    { step: 1, title: 'Video', lines: [data.level === 'College' ? `College · Class of ${gradYear}` : data.level, data.cardEmail] },
    { step: 2, title: 'Footage', lines: [data.footage, data.jerseys] },
    { step: 3, title: 'Your details', lines: [data.buyerName, data.buyerEmail] },
  ];

  async function pay() {
    if (sending || !isComplete()) return;
    if (!accepted) {
      setError('Please check the box to continue.');
      document.getElementById('refundPolicy')?.focus();
      return;
    }
    setSending(true);
    setSendFailed(false);
    try {
      await sendOrder(data, pack, orderNumber, price);
    } catch {
      setSendFailed(true);
      setSending(false);
      return;
    }
    const sent = { number: orderNumber, pack: pack.id, promo };
    saveSentOrder(sent);
    // flushSync: apaga el aviso de "¿salir del sitio?" antes de abrir PayPal
    flushSync(() => onSent(sent));
    if (paypalUrl) window.location.assign(paypalUrl);
  }

  return (
    <>
      <ul className={styles.review}>
        {review.map((r) => (
          <li key={r.title}>
            <div>
              <strong>{r.title}</strong>
              {r.lines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            <button type="button" className={styles.edit} onClick={() => goTo(r.step)}>
              Edit<span className="sr-only"> {r.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <Check
        id="refundPolicy"
        checked={accepted}
        error={error}
        onChange={(checked) => {
          setAccepted(checked);
          setError('');
        }}
      >
        I have read the{' '}
        <Link to="/refunds" target="_blank" className="text-link">
          Refund Policy
        </Link>
        . I understand all sales are final, except as stated there.
      </Check>

      {sendFailed && (
        <p className={styles.alert} role="alert">
          We couldn’t send your order, and you haven’t been charged. Check your connection and try
          again, or write to us at <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      )}

      <button type="button" className="btn btn-primary btn-lg btn-block" onClick={pay} aria-disabled={sending}>
        {sending ? 'Sending your order…' : paypalUrl ? `Pay $${price} with PayPal` : 'Request a PayPal invoice'}
      </button>
      <p className={styles.secure}>
        {paypalUrl
          ? 'We send your order details, then PayPal opens. Pay with your PayPal account or a card.'
          : `We’ll email you a PayPal invoice for $${price} USD.`}
      </p>
    </>
  );
}

// Lo que ve el cliente si ya mandó el pedido (por ejemplo, si vuelve de PayPal sin pagar)
export function OrderSent({ order, pack, onRestart }: { order: SentOrder; pack: Pack; onRestart: () => void }) {
  // Se respeta el precio con el que hizo el pedido, aunque la promo haya terminado
  const { price, paypalUrl } = getOffer(pack, !!order.promo);

  return (
    <>
      <p>
        We have your details. Your order number is <strong className={styles.number}>{order.number}</strong>.
      </p>
      {paypalUrl ? (
        <>
          <p className="muted">Your order starts once your payment is complete.</p>
          <a href={paypalUrl} className="btn btn-primary btn-lg btn-block">
            Pay ${price} with PayPal
          </a>
          <Link to={`/thank-you?pack=${pack.id}`} className="btn btn-secondary btn-lg btn-block">
            I’ve already paid
          </Link>
        </>
      ) : (
        <p>We’ll email you a PayPal invoice for ${price} USD. Your order starts once it’s paid.</p>
      )}
      <p className={styles.secure}>
        Need to change something? Write to us with your order number.{' '}
        <button type="button" className={styles.edit} onClick={onRestart}>
          Start a new order
        </button>
      </p>
    </>
  );
}
