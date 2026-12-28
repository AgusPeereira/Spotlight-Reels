import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { site } from '../config/site';
import { useSeo } from '../hooks/useSeo';
import { readSentOrder, saveSentOrder } from '../order/orderData';
import Beam from '../components/Beam';
import ContactHelp from '../components/ContactHelp';
import styles from './ThankYou.module.css';

// Dos páginas en una:
// - /payment-received (fromPaypal): PayPal trae acá al cliente cuando termina de pagar.
// - /thank-you: para quien vuelve por su cuenta y toca "I've already paid".
// Es solo un mensaje para el cliente: el pago se verifica siempre en PayPal.
export default function ThankYou({ fromPaypal = false }: { fromPaypal?: boolean }) {
  // PayPal puede agregar el estado del pago a la dirección (?st=Completed o ?st=Pending)
  const [params] = useSearchParams();
  const pending = params.get('st')?.toLowerCase() === 'pending';
  const paid = fromPaypal && !pending;

  useSeo(
    paid ? 'Payment received | Spotlight Reels' : 'Thank you | Spotlight Reels',
    'Thank you for your order. Here is what happens next.',
  );

  const [order] = useState(readSentOrder);

  // Ya pagó: si vuelve a la compra, no le pedimos que pague otra vez
  useEffect(() => {
    if (fromPaypal && order) saveSentOrder({ ...order, paid: true });
  }, [fromPaypal, order]);

  const hasForm = site.orderFormUrl.trim() !== '';

  return (
    <section className={styles.page} aria-labelledby="thanks-title">
      <Beam variant="hero" className={styles.beam} />
      <div className={`container ${styles.inner}`}>
        <h1 id="thanks-title" className={styles.title}>
          {paid ? (
            <>
              Payment received. <em>Thank you!</em>
            </>
          ) : (
            <>
              Thank you <em>for your order!</em>
            </>
          )}
        </h1>

        {order && (
          <p className={styles.fallback}>
            Your order number: <strong>{order.number}</strong>
          </p>
        )}
        <p className="lead">
          {paid
            ? 'Next, we check your footage and start on your videos. They arrive by email, with edits included. PayPal will email you the receipt.'
            : 'Once PayPal confirms your payment, we check your footage and start on your videos. They arrive by email, with edits included.'}
        </p>

        <div className={styles.info}>
          <h2 className={styles.infoTitle}>When does the clock start?</h2>
          <p className="muted">
            Your pack’s delivery time starts once we have your payment and your complete footage
            and details. If something is missing, we’ll message you right away.
          </p>
        </div>

        {/* Sin número de pedido no sabemos si completó sus datos en la web */}
        {!order && (
          <div className={styles.info}>
            <h2 className={styles.infoTitle}>Paid, but didn’t fill in the player’s details?</h2>
            {hasForm ? (
              <p className="muted">
                Send them with our{' '}
                <a href={site.orderFormUrl} target="_blank" rel="noopener noreferrer" className="text-link">
                  order form<span className="sr-only"> (opens in a new tab)</span>
                </a>
                . Keep your PayPal receipt handy: it asks for the transaction ID.
              </p>
            ) : (
              <p className="muted">We’ll email you the order form within 1 hour.</p>
            )}
          </div>
        )}

        <ContactHelp />

        {!fromPaypal && (
          <p className={styles.notYet}>
            Haven’t paid yet?{' '}
            <Link to={order && !order.paid ? `/order/${order.pack}` : '/#packages'} className="text-link">
              {order && !order.paid ? 'Go back to your order' : 'See packages'}
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
